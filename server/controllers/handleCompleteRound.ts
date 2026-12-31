import { Request, Response } from "express";
import {
  compareResults,
  errorHandler,
  getCredentials,
  getDroppedAsset,
  getLeaderboards,
  getStandingsKey,
  getVisitor,
  parseEntry,
  readRoundToken,
  RoundTokenPayload,
  serializeEntry,
} from "@utils/index.js";
import { Attempt, calculateResult, CompletedRound, getMissedWords, getWords } from "@shared/types/TypingGame.js";

const MAX_SPEED_TEST_MS = 30 * 60 * 1000;
/** Faster than sustained world-record typing, so anything above it wasn't typed by hand. */
const MAX_WPM = 250;
/** Allows for small differences between the player's clock and the server's. */
const CLOCK_TOLERANCE_MS = 500;
const MAX_WORD_LENGTH = 1600;

const isAttempt = ({ typed, current, keystrokes }: any, words: string[]): boolean =>
  Array.isArray(typed) &&
  typed.length <= words.length &&
  [...typed, current].every((word) => typeof word === "string" && word.length <= MAX_WORD_LENGTH) &&
  typed.every(Boolean) &&
  Number.isInteger(keystrokes) &&
  keystrokes >= 0;

/** The player can take their time before the first key, so a test may be open for longer than its clock ran. */
const isPlausibleSpeed = (attempt: Attempt, words: string[], { issuedAt, seconds }: RoundTokenPayload) => {
  const sinceIssued = Date.now() - issuedAt;
  const isAllTyped = attempt.typed.length === words.length;
  if (!isAllTyped && sinceIssued < seconds * 1000 - CLOCK_TOLERANCE_MS) return false;

  const characters = [...attempt.typed, attempt.current].join(" ").length;
  const minutes = Math.min(sinceIssued, seconds * 1000) / 60000;
  return characters / 5 <= MAX_WPM * minutes;
};

export const handleCompleteRound = async (req: Request, res: Response) => {
  try {
    const credentials = getCredentials(req.query);
    const { assetId, urlSlug, visitorId } = credentials;
    const { token, typed, current, keystrokes } = req.body;

    const round = readRoundToken(token);
    if (!round || round.assetId !== assetId || round.visitorId !== visitorId) {
      return res.status(400).json({ success: false, message: "This round isn't valid. Start a new one." });
    }

    const { difficulty, issuedAt, mode, seconds, text } = round;
    const isSpeedTest = mode === "speed";
    if (isSpeedTest && Date.now() - issuedAt > MAX_SPEED_TEST_MS) {
      return res.status(400).json({ success: false, message: "This round has expired. Start a new one." });
    }

    const words = getWords(text);
    const attempt: Attempt = { typed, current, keystrokes };
    if (!isAttempt(attempt, words) || (isSpeedTest && !isPlausibleSpeed(attempt, words, round))) {
      return res.status(400).json({ success: false, message: "This result couldn't be scored. Try another round." });
    }
    const result = calculateResult(words, attempt);

    const [droppedAsset, { displayName, profileId, visitor }] = await Promise.all([
      getDroppedAsset(credentials),
      getVisitor(credentials),
    ]);

    const { standings } = droppedAsset.dataObject;
    const key = getStandingsKey(seconds);
    const previous = profileId && standings?.[key]?.[difficulty]?.[profileId];
    const isNewBest =
      isSpeedTest && !!profileId && result.words > 0 && (!previous || compareResults(result, parseEntry(previous)) < 0);
    const entry = serializeEntry(displayName, result);

    await droppedAsset.updateDataObject(isNewBest ? { [`standings.${key}.${difficulty}.${profileId}`]: entry } : {}, {
      analytics: [{ analyticName: "completions", profileId, uniqueKey: profileId, urlSlug }],
    });

    if (isNewBest) {
      droppedAsset.dataObject.standings = {
        ...standings,
        [key]: { ...standings?.[key], [difficulty]: { ...standings?.[key]?.[difficulty], [profileId]: entry } },
      };

      visitor
        .triggerParticle({ name: "Sparkle", duration: 3 })
        .catch((error) =>
          errorHandler({ error, functionName: "handleCompleteRound", message: "Error triggering particle effect" }),
        );
    }

    const completedRound: CompletedRound = {
      mode,
      displayName,
      result,
      missedWords: getMissedWords(words, typed),
      isNewBest,
      isRanked: isSpeedTest && !!profileId,
      ...(isSpeedTest && { seconds, leaderboards: getLeaderboards(droppedAsset.dataObject, seconds, profileId) }),
    };
    return res.json({ success: true, ...completedRound });
  } catch (error) {
    return errorHandler({
      error,
      functionName: "handleCompleteRound",
      message: "Your score could not be saved. Try another round.",
      req,
      res,
    });
  }
};
