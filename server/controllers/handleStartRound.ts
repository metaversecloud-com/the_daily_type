import { Request, Response } from "express";
import {
  createRoundToken,
  errorHandler,
  getCredentials,
  getDroppedAsset,
  getSpeedTestLength,
  pickStories,
} from "@utils/index.js";
import { isDifficulty, isMode, Round } from "@shared/types/TypingGame.js";

export const handleStartRound = async (req: Request, res: Response) => {
  try {
    const credentials = getCredentials(req.query);
    const { assetId, profileId, urlSlug, visitorId } = credentials;
    const { difficulty, mode, previousTitle } = req.body;
    if (!isDifficulty(difficulty)) {
      return res.status(400).json({ success: false, message: "Choose easy, medium or hard." });
    }
    if (!isMode(mode)) {
      return res.status(400).json({ success: false, message: "Choose the speed test or practice." });
    }

    const droppedAsset = await getDroppedAsset(credentials);
    const seconds = getSpeedTestLength(droppedAsset.dataObject);
    const stories = pickStories(droppedAsset.dataObject, { difficulty, mode, previousTitle, seconds });

    droppedAsset
      .updateDataObject({}, { analytics: [{ analyticName: "starts", profileId, uniqueKey: profileId, urlSlug }] })
      .catch((error) =>
        errorHandler({ error, functionName: "handleStartRound", message: "Error recording start analytics" }),
      );

    const text = stories.map((story) => story.text).join(" ");
    const token = createRoundToken({ assetId, difficulty, issuedAt: Date.now(), mode, seconds, text, visitorId });
    const round: Round = { token, mode, seconds, stories };
    return res.json({ success: true, ...round });
  } catch (error) {
    return errorHandler({ error, functionName: "handleStartRound", message: "Error starting the round", req, res });
  }
};
