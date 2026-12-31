import { Difficulty } from "@shared/types/TypingGame";

export const DIFFICULTY_DETAILS: Record<Difficulty, { label: string; description: string }> = {
  easy: { label: "Easy", description: "Short words" },
  medium: { label: "Medium", description: "Longer sentences" },
  hard: { label: "Hard", description: "Numbers and marks" },
};

export const pluralize = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;
