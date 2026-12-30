/** Types, limits and scoring shared by the client and server. */

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const isDifficulty = (value: unknown): value is Difficulty => DIFFICULTIES.includes(value as Difficulty);

/** A speed test runs against the clock and is ranked. Practice has no clock and is never saved. */
export const MODES = ["speed", "practice"] as const;
export type Mode = (typeof MODES)[number];

export const isMode = (value: unknown): value is Mode => MODES.includes(value as Mode);

/** Speed test lengths an admin can choose from, in seconds. */
export const SPEED_TEST_LENGTHS = [30, 60, 90, 120] as const;
export type SpeedTestLength = (typeof SPEED_TEST_LENGTHS)[number];
export const DEFAULT_SPEED_TEST_LENGTH: SpeedTestLength = 60;

export const isSpeedTestLength = (value: unknown): value is SpeedTestLength =>
  SPEED_TEST_LENGTHS.includes(value as SpeedTestLength);

export interface Story {
  title: string;
  text: string;
}

export const STORY_LIMITS = { maxTitle: 80, minText: 40, maxText: 1500, maxPerDifficulty: 10 };

/** Admin-written stories as typed: a headline, the story on the lines below it, and a blank line between stories. */
export type StoryText = Record<Difficulty, string>;

export interface RoundResult {
  /** Words typed exactly right. This is what the standings rank on. */
  words: number;
  /** Whole percentage, 0-100. Breaks ties in the standings. */
  accuracy: number;
}

export interface LeaderboardEntry extends RoundResult {
  rank: number;
  name: string;
  isMe: boolean;
}

export interface LeaderboardView {
  top: LeaderboardEntry[];
  /** The current player's entry, even when they are outside the top list. */
  me: LeaderboardEntry | null;
}

export type Leaderboards = Record<Difficulty, LeaderboardView>;

export interface GameState {
  isAdmin: boolean;
  /** The current speed test length. `leaderboards` holds the standings for this length only. */
  seconds: SpeedTestLength;
  leaderboards: Leaderboards;
  /** Only sent to admins. An empty level uses the built-in stories. */
  customStories?: StoryText;
}

export interface Round {
  token: string;
  mode: Mode;
  seconds: SpeedTestLength;
  /** One story for practice; enough of them to outlast the clock for a speed test. */
  stories: Story[];
}

export interface Attempt {
  /** Every word the player finished, in order. */
  typed: string[];
  /** The word they were part-way through when the round ended, or "". */
  current: string;
  /** Characters typed, not counting spaces. Includes ones that were deleted. */
  keystrokes: number;
}

export interface CompletedRound {
  mode: Mode;
  displayName: string;
  result: RoundResult;
  missedWords: string[];
  isNewBest: boolean;
  /** False for practice, and when the player has no profile to save a score against. */
  isRanked: boolean;
  /** Sent after a speed test, together, so the standings always match the length they are for. */
  seconds?: SpeedTestLength;
  leaderboards?: Leaderboards;
}

export const getWords = (text: string) => text.split(" ").filter(Boolean);

/** Swaps characters most keyboards can't type (or auto-insert) for plain ones, so stories and answers can match. */
export const normalizeCharacters = (text: string) =>
  text
    .normalize("NFC")
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    // Emoji and other characters that take up two positions in a string.
    .replace(/[\u{10000}-\u{10FFFF}]/gu, "");

const countMatches = (word: string, typed: string) => [...typed].filter((character, i) => character === word[i]).length;

/**
 * Accuracy is correct characters out of every character typed, so mistakes still count after they are corrected.
 * Letters left out of a finished word count as mistakes too.
 */
export const calculateResult = (words: string[], { typed, current, keystrokes }: Attempt): RoundResult => {
  let correctWords = 0;
  let correctCharacters = 0;
  let typedCharacters = 0;
  let missingCharacters = 0;

  typed.forEach((entry, i) => {
    if (entry === words[i]) correctWords++;
    correctCharacters += countMatches(words[i], entry);
    typedCharacters += entry.length;
    missingCharacters += Math.max(words[i].length - entry.length, 0);
  });

  const currentWord = words[typed.length];
  if (current && currentWord) {
    // Time can run out after the last letter but before the space.
    if (current === currentWord) correctWords++;
    correctCharacters += countMatches(currentWord, current);
    typedCharacters += current.length;
  }

  const total = Math.max(keystrokes, typedCharacters) + missingCharacters;
  return { words: correctWords, accuracy: total ? Math.round((correctCharacters / total) * 100) : 0 };
};

/** Finished words that had a mistake, without the punctuation around them. */
export const getMissedWords = (words: string[], typed: string[]) => [
  ...new Set(
    typed
      .map((entry, i) =>
        entry === words[i] ? "" : words[i].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") || words[i],
      )
      .filter(Boolean),
  ),
];
