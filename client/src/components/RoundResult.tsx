import { useEffect, useRef } from "react";

// components
import { Leaderboard, StatStrip } from "@/components";

// utils
import { pluralize } from "@/utils";
import { CompletedRound, Difficulty } from "@shared/types/TypingGame";

const MAX_MISSED_WORDS = 8;

const getHeadline = ({ displayName, mode, result: { words } }: CompletedRound) => {
  if (!words) return "Story still developing";
  if (mode === "practice") return `${displayName} finishes the whole story!`;
  return `${displayName} files ${pluralize(words, "word")} before deadline!`;
};

const getMessage = ({ isNewBest, isRanked, mode, result }: CompletedRound, best?: number) => {
  if (mode === "practice") return "You've got the write stuff. Ready to try it against the clock?";
  if (!result.words) return "Every reporter starts somewhere. Try Practice, or have another go.";
  if (!isRanked) return "Sign in to Topia to save your scores.";
  if (isNewBest) return "That's a new personal best. Hot off the press!";
  return `Another story in the paper. Your best is still ${pluralize(best ?? 0, "word")}.`;
};

export const RoundResult = ({
  difficulty,
  isStarting,
  onChangeLevel,
  onPlayAgain,
  onTrySpeedTest,
  round,
}: {
  difficulty: Difficulty;
  isStarting: boolean;
  onChangeLevel: () => void;
  onPlayAgain: () => void;
  onTrySpeedTest: () => void;
  round: CompletedRound;
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { isNewBest, leaderboards, missedWords, mode, result, seconds } = round;
  const leaderboard = leaderboards?.[difficulty];
  const isPractice = mode === "practice";

  // The typing box has gone, so move focus here for keyboard and screen reader users.
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className={`tg-result ${leaderboard ? "tg-result-ranked" : ""}`}>
      <section className="tg-result-main">
        <h2 ref={headingRef} tabIndex={-1}>
          {getHeadline(round)}
        </h2>
        <p className="tg-deck">{getMessage(round, leaderboard?.me?.words)}</p>
        <StatStrip
          className={`tg-strip-accent ${isNewBest ? "tg-stamp" : ""}`}
          stats={[
            ["Correct words", result.words],
            ["Accuracy", `${result.accuracy}%`],
          ]}
        />
        {missedWords.length > 0 && (
          <div>
            <h3>Words to try again</h3>
            <ul className="tg-missed">
              {missedWords.slice(0, MAX_MISSED_WORDS).map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="tg-actions">
          <button type="button" className="tg-btn tg-btn-primary" disabled={isStarting} onClick={onPlayAgain}>
            {isPractice ? "Practice another" : "Type another story"} <span aria-hidden="true">→</span>
          </button>
          {isPractice && (
            <button type="button" className="tg-btn" disabled={isStarting} onClick={onTrySpeedTest}>
              Try the speed test
            </button>
          )}
          <button type="button" className="tg-btn" disabled={isStarting} onClick={onChangeLevel}>
            Change level
          </button>
        </div>
      </section>
      {leaderboard && seconds && <Leaderboard difficulty={difficulty} leaderboard={leaderboard} seconds={seconds} />}
    </div>
  );
};

export default RoundResult;
