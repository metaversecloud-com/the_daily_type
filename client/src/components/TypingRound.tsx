import { ChangeEvent, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

// components
import { StatStrip } from "@/components";

// utils
import { Attempt, calculateResult, getWords, normalizeCharacters, Round } from "@shared/types/TypingGame";

/** How many letters past the end of a word are kept, so a missed space can't fill the page. */
const MAX_EXTRA_LETTERS = 6;

/** Lines kept in view below the one being typed. */
const LINES_AHEAD = 2;

const Word = memo(({ isCurrent, text, typed }: { isCurrent: boolean; text: string; typed?: string }) => {
  const isFinished = !isCurrent && typed !== undefined;
  const entry = typed ?? "";

  const getClassName = (character: string, i: number) => {
    if (i < entry.length) return entry[i] === character ? "tg-correct" : "tg-wrong";
    if (isFinished) return "tg-wrong";
    return isCurrent && i === entry.length ? "tg-caret" : undefined;
  };

  return (
    <span className={`tg-word ${isCurrent ? "tg-word-now" : ""}`}>
      {[...text].map((character, i) => (
        <span key={i} className={getClassName(character, i)}>
          {character}
        </span>
      ))}
      {entry.length > text.length && <span className="tg-wrong">{entry.slice(text.length)}</span>}
      {isCurrent && entry.length >= text.length && <span className="tg-caret-end" />}
    </span>
  );
});

export const TypingRound = ({
  onFinish,
  onQuit,
  onRestart,
  round,
}: {
  onFinish: (attempt: Attempt) => void;
  onQuit: () => void;
  onRestart: () => void;
  round: Round;
}) => {
  const isSpeedTest = round.mode === "speed";
  const durationMs = round.seconds * 1000;

  const [typed, setTyped] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  const startedAt = useRef<number | null>(null);
  const keystrokes = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  // Each story, with the position of its first word in the whole round.
  const stories = useMemo(() => {
    let start = 0;
    return round.stories.map(({ title, text }) => {
      const words = getWords(text);
      const story = { title, text, words, start };
      start += words.length;
      return story;
    });
  }, [round]);
  const words = useMemo(() => stories.flatMap((story) => story.words), [stories]);

  const wordIndex = typed.length;
  const story = [...stories].reverse().find(({ start }) => start <= Math.min(wordIndex, words.length - 1))!;
  const hasStarted = wordIndex > 0 || current !== "";

  const finish = (attempt: Attempt) => {
    if (isFinished) return;
    setIsFinished(true);
    onFinish(attempt);
  };

  // The player just pressed Start, so typing should work straight away.
  useEffect(() => inputRef.current?.focus(), []);

  useEffect(() => {
    if (!isSpeedTest || !hasStarted || isFinished) return;
    const timer = setInterval(() => setElapsedMs(performance.now() - startedAt.current!), 200);
    return () => clearInterval(timer);
  }, [isSpeedTest, hasStarted, isFinished]);

  useEffect(() => {
    if (isSpeedTest && elapsedMs >= durationMs) finish({ typed, current, keystrokes: keystrokes.current });
  }, [elapsedMs]);

  // Leave the story still until the player nears the bottom, then move it up just enough to show what comes next.
  useLayoutEffect(() => {
    const copy = copyRef.current;
    const word = copy?.querySelector<HTMLElement>(".tg-word-now");
    if (!copy || !word) return;
    const lineHeight = parseFloat(getComputedStyle(copy).lineHeight);
    const visibleLines = Math.round(copy.clientHeight / lineHeight);
    const line = Math.round(word.offsetTop / lineHeight);
    const isNewStory = wordIndex === story.start;
    const prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    copy.scrollTo({
      top: Math.max(line + LINES_AHEAD + 1 - visibleLines, 0) * lineHeight,
      behavior: isNewStory || prefersStill ? "instant" : "smooth",
    });
  }, [wordIndex]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isFinished) return;
    const now = performance.now();
    // Browsers slow timers down in background tabs, so check the clock here too.
    if (isSpeedTest && startedAt.current !== null && now - startedAt.current >= durationMs) {
      setElapsedMs(durationMs);
      return;
    }

    // Usually one more letter or a space, but some keyboards insert whole words.
    const entries = normalizeCharacters(event.target.value).split(" ");
    const letters = entries.join("").length;
    if (letters && startedAt.current === null) startedAt.current = now;
    keystrokes.current += Math.max(letters - current.length, 0);

    const nextTyped = [...typed];
    const trim = (entry: string) => entry.slice(0, (words[nextTyped.length]?.length ?? 0) + MAX_EXTRA_LETTERS);
    let nextCurrent = trim(entries.pop()!);
    for (const entry of entries) if (entry && nextTyped.length < words.length) nextTyped.push(trim(entry));

    // The last word has no space after it.
    if (nextTyped.length === words.length - 1 && nextCurrent === words[words.length - 1]) nextTyped.push(nextCurrent);
    if (nextTyped.length === words.length) nextCurrent = "";

    setTyped(nextTyped);
    setCurrent(nextCurrent);
    if (nextTyped.length === words.length) {
      finish({ typed: nextTyped, current: "", keystrokes: keystrokes.current });
    }
  };

  const result = calculateResult(words, { typed, current, keystrokes: keystrokes.current });
  const secondsLeft = Math.max(Math.ceil((durationMs - elapsedMs) / 1000), 0);

  const getHint = () => {
    if (isFinished) return isSpeedTest ? "Time! Sending your story to print…" : "Sending your story to print…";
    if (!isFocused) return "Click the story to keep typing.";
    if (hasStarted) return "Press space after each word.";
    return isSpeedTest ? "The clock starts when you do." : "Start whenever you're ready.";
  };

  return (
    <>
      <StatStrip
        stats={[
          isSpeedTest
            ? ["Time left", secondsLeft]
            : ["Story typed", `${Math.round((wordIndex / words.length) * 100)}%`],
          ["Correct words", result.words],
          ["Accuracy", hasStarted ? `${result.accuracy}%` : "–"],
        ]}
      />
      <p className="tg-sr-only" role="status">
        {isSpeedTest && hasStarted && secondsLeft <= 10 && !isFinished && "10 seconds left"}
      </p>

      <section className="tg-story">
        <h2>{story.title}</h2>
        <p className="tg-sr-only" id="story-text">
          {story.text}
        </p>
        <div className="tg-copy-box" onClick={() => inputRef.current?.focus()}>
          <label className="tg-sr-only" htmlFor="typing-input">
            Type the story
          </label>
          <input
            ref={inputRef}
            id="typing-input"
            className="tg-copy-input"
            value={current}
            readOnly={isFinished}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onPaste={(event) => event.preventDefault()}
            onDrop={(event) => event.preventDefault()}
            aria-describedby="story-text"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="tg-copy" ref={copyRef} aria-hidden="true">
            {story.words.map((text, i) => {
              const index = story.start + i;
              const isCurrent = index === wordIndex;
              return <Word key={index} text={text} typed={isCurrent ? current : typed[index]} isCurrent={isCurrent} />;
            })}
          </div>
        </div>
        <p className="tg-note tg-hint" role="status">
          {getHint()}
        </p>
        <div className="tg-actions">
          <button type="button" className="tg-btn tg-btn-plain" disabled={isFinished} onClick={onQuit}>
            Quit
          </button>
          <button type="button" className="tg-btn tg-btn-plain" disabled={isFinished} onClick={onRestart}>
            {isSpeedTest ? "New story" : "Start over"}
          </button>
        </div>
      </section>
    </>
  );
};

export default TypingRound;
