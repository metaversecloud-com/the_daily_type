import {
  DEFAULT_SPEED_TEST_LENGTH,
  DIFFICULTIES,
  Difficulty,
  isSpeedTestLength,
  LeaderboardEntry,
  Leaderboards,
  RoundResult,
  SPEED_TEST_LENGTHS,
  SpeedTestLength,
} from "@shared/types/TypingGame.js";
import { StandingsKey, TypingGameDataObject } from "../types/index.js";

const TOP_COUNT = 10;

export const getStandingsKey = (seconds: SpeedTestLength): StandingsKey => `s${seconds}`;

export const createEmptyStandings = (): TypingGameDataObject["standings"] =>
  Object.fromEntries(
    SPEED_TEST_LENGTHS.map((seconds) => [getStandingsKey(seconds), { easy: {}, medium: {}, hard: {} }]),
  );

export const getSpeedTestLength = ({ speedTestSeconds }: TypingGameDataObject) =>
  isSpeedTestLength(speedTestSeconds) ? speedTestSeconds : DEFAULT_SPEED_TEST_LENGTH;

/** Stored as "displayName|words|accuracy". */
export const serializeEntry = (name: string, { words, accuracy }: RoundResult) =>
  `${name.replace(/\|/g, " ").trim() || "Player"}|${words}|${accuracy}`;

export const parseEntry = (entry: string): RoundResult & { name: string } => {
  const [name, words, accuracy] = entry.split("|");
  return { name, words: Number(words) || 0, accuracy: Number(accuracy) || 0 };
};

/** Sorts better results first: more correct words, then higher accuracy. */
export const compareResults = (a: RoundResult, b: RoundResult) => b.words - a.words || b.accuracy - a.accuracy;

export const getLeaderboards = (
  dataObject: TypingGameDataObject,
  seconds: SpeedTestLength,
  profileId?: string,
): Leaderboards => {
  const standings = dataObject.standings?.[getStandingsKey(seconds)];

  const getView = (difficulty: Difficulty) => {
    const entries: LeaderboardEntry[] = Object.entries(standings?.[difficulty] ?? {})
      .map(([id, entry]) => ({ ...parseEntry(entry), isMe: id === profileId, rank: 0 }))
      .sort((a, b) => compareResults(a, b) || a.name.localeCompare(b.name))
      .map((entry, index) => ({ ...entry, rank: index + 1 }));

    return { top: entries.slice(0, TOP_COUNT), me: entries.find(({ isMe }) => isMe) ?? null };
  };

  return Object.fromEntries(DIFFICULTIES.map((difficulty) => [difficulty, getView(difficulty)])) as Leaderboards;
};
