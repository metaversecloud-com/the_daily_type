import {
  DIFFICULTIES,
  Difficulty,
  getWords,
  Mode,
  normalizeCharacters,
  SpeedTestLength,
  Story,
  STORY_LIMITS,
  StoryText,
} from "@shared/types/TypingGame.js";
import { TypingGameDataObject } from "../types/index.js";
import { DEFAULT_STORIES } from "./defaultStories.js";

/** Enough words that even the fastest typists don't reach the end of a speed test. */
const WORDS_PER_SECOND = 5;

/** Reads stories written as a headline, the story below it, and a blank line between stories. */
export const parseStories = (text: string): Story[] =>
  normalizeCharacters(text.replace(/\r\n?/g, "\n"))
    .split(/\n\s*\n/)
    .map((block) => {
      const [title, ...lines] = block.trim().split("\n");
      return {
        title: getWords(title.replace(/\s+/g, " ")).join(" "),
        text: lines.join(" ").replace(/\s+/g, " ").trim(),
      };
    })
    .filter(({ title }) => title);

const shuffle = <T>(items: T[]) => {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/** Picks stories in a random order, leaving the one the player just had until last. */
export const pickStories = (
  dataObject: TypingGameDataObject,
  {
    difficulty,
    mode,
    previousTitle,
    seconds,
  }: {
    difficulty: Difficulty;
    mode: Mode;
    previousTitle?: string;
    seconds: SpeedTestLength;
  },
): Story[] => {
  const custom = parseStories(dataObject.stories?.[difficulty] ?? "");
  const shuffled = shuffle(custom.length ? custom : DEFAULT_STORIES[difficulty]);
  const ordered = [
    ...shuffled.filter(({ title }) => title !== previousTitle),
    ...shuffled.filter(({ title }) => title === previousTitle),
  ];
  if (mode === "practice") return ordered.slice(0, 1);

  const picked: Story[] = [];
  let wordCount = 0;
  for (let i = 0; wordCount < seconds * WORDS_PER_SECOND; i++) {
    const story = ordered[i % ordered.length];
    picked.push(story);
    wordCount += getWords(story.text).length;
  }
  return picked;
};

/** Cleans admin-written stories, or returns a message explaining what to fix. */
export const validateStories = (input: any): { stories: StoryText } | { message: string } => {
  const { maxTitle, minText, maxText, maxPerDifficulty } = STORY_LIMITS;
  const cleaned = {} as StoryText;

  for (const difficulty of DIFFICULTIES) {
    const text = input?.[difficulty];
    if (typeof text !== "string") return { message: `Stories for ${difficulty} must be text.` };

    const stories = parseStories(text);
    if (stories.length > maxPerDifficulty) {
      return { message: `Use at most ${maxPerDifficulty} stories for ${difficulty}. You have ${stories.length}.` };
    }

    for (const [i, story] of stories.entries()) {
      const name = `Story ${i + 1} for ${difficulty}`;
      if (!story.text)
        return { message: `${name} needs a headline on the first line and the story on the line below.` };
      if (story.title.length > maxTitle) {
        return { message: `${name} has a headline of ${story.title.length} characters. Use up to ${maxTitle}.` };
      }
      if (story.text.length < minText || story.text.length > maxText) {
        return { message: `${name} has ${story.text.length} characters. Use ${minText} to ${maxText}.` };
      }
    }
    cleaned[difficulty] = stories.map(({ title, text }) => `${title}\n${text}`).join("\n\n");
  }

  return { stories: cleaned };
};
