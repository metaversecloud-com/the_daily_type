import express from "express";
import request from "supertest";

import router from "../routes.js";
import { DIFFICULTIES, getWords, Story } from "@shared/types/TypingGame.js";
import { DEFAULT_STORIES } from "../utils/defaultStories.js";
import { validateStories } from "../utils/stories.js";

const { __mock: topia } = require("../mocks/@rtsdk/topia");

const app = express();
app.use(express.json());
app.use("/api", router);

const credentials = {
  assetId: "asset-123",
  interactiveNonce: "nonce-xyz",
  interactivePublicKey: "test-key",
  profileId: "profile-1",
  urlSlug: "my-world",
  visitorId: 1,
};

const post = (path: string, body: object = {}, query: object = credentials) =>
  request(app).post(`/api${path}`).query(query).send(body);

const NOW = 1_800_000_000_000;
let now = NOW;

/** Ten five-letter words, so a story is easy to count. */
const TEXT = "alpha bravo candy delta eagle frost grape house igloo jelly";
const WORDS = TEXT.split(" ");
const CUSTOM = { easy: `Test story\n${TEXT}`, medium: "", hard: "" };

const startRound = async (options: object = {}) =>
  (await post("/rounds", { difficulty: "easy", mode: "speed", ...options })).body;

/** Starts a round, lets time pass, then submits it. */
const play = async ({
  waitMs = 61_000,
  typed = WORDS,
  difficulty = "easy",
  mode = "speed",
  ...attempt
}: { waitMs?: number; typed?: unknown; difficulty?: string; mode?: string } & Record<string, unknown> = {}) => {
  const { token } = await startRound({ difficulty, mode });
  now += waitMs;
  return post("/rounds/complete", { token, typed, current: "", keystrokes: 50, ...attempt });
};

beforeEach(() => {
  topia.reset();
  now = NOW;
  jest.spyOn(Date, "now").mockImplementation(() => now);
  jest.spyOn(console, "error").mockImplementation(() => {});
});

test("GET /system/health returns status OK", async () => {
  const res = await request(app).get("/api/system/health");
  expect(res.status).toBe(200);
  expect(res.body.status).toBe("OK");
});

describe("credentials", () => {
  test.each([
    ["missing", { ...credentials, interactiveNonce: undefined }, 400],
    ["for another app", { ...credentials, interactivePublicKey: "other" }, 401],
  ])("rejects credentials that are %s", async (_name, query, status) => {
    const res = await request(app).get("/api/game-state").query(query);
    expect(res.status).toBe(status);
    expect(res.body.success).toBe(false);
  });

  test("are passed to the SDK", async () => {
    await request(app).get("/api/game-state").query(credentials);
    const expected = { credentials: expect.objectContaining({ interactiveNonce: "nonce-xyz", visitorId: 1 }) };
    expect(topia.getDroppedAsset).toHaveBeenCalledWith("asset-123", "my-world", expected);
    expect(topia.getVisitor).toHaveBeenCalledWith(1, "my-world", expected);
  });
});

describe("GET /game-state", () => {
  const getGameState = () => request(app).get("/api/game-state").query(credentials);

  test("sets up a 60-second test with empty standings, and keeps other stored data", async () => {
    topia.dataObject = { leaderboard: { easy: { old: "Old|1|1|100" } } };
    const res = await getGameState();
    expect(res.body).toMatchObject({ seconds: 60, leaderboards: { easy: { top: [], me: null } } });
    expect(topia.dataObject.speedTestSeconds).toBe(60);
    expect(Object.keys(topia.dataObject.standings)).toEqual(["s30", "s60", "s90", "s120"]);
    expect(topia.dataObject.leaderboard).toEqual({ easy: { old: "Old|1|1|100" } });
  });

  test("ranks by correct words, then accuracy, and finds a player outside the top 10", async () => {
    const easy: Record<string, string> = {
      "profile-1": "Ada|5|100",
      "a": "Less accurate|50|83",
      "b": "Accurate|50|99",
    };
    for (let i = 0; i < 10; i++) easy[`p${i}`] = `Player ${i}|${20 + i}|100`;
    topia.dataObject = { speedTestSeconds: 60, standings: { s60: { easy } } };

    const { top, me } = (await getGameState()).body.leaderboards.easy;
    expect(top).toHaveLength(10);
    expect(top.slice(0, 2).map(({ name }: any) => name)).toEqual(["Accurate", "Less accurate"]);
    expect(me).toEqual({ rank: 13, name: "Ada", words: 5, accuracy: 100, isMe: true });
  });

  test("only shows standings for the current length", async () => {
    topia.dataObject = { speedTestSeconds: 30, standings: { s60: { easy: { a: "A|50|100" } } } };
    expect((await getGameState()).body).toMatchObject({ seconds: 30, leaderboards: { easy: { top: [] } } });
  });

  test("only sends custom stories to admins, and never sends profile ids", async () => {
    topia.dataObject = {
      speedTestSeconds: 60,
      standings: { s60: { easy: { "profile-1": "Ada|5|100" } } },
      stories: { easy: CUSTOM.easy },
    };
    const player = await getGameState();
    expect(player.body).not.toHaveProperty("customStories");
    expect(JSON.stringify(player.body)).not.toContain("profile-1");

    topia.visitor.isAdmin = true;
    expect((await getGameState()).body.customStories).toEqual(CUSTOM);
  });
});

describe("POST /rounds", () => {
  test.each([
    ["difficulty", { difficulty: "constructor", mode: "speed" }],
    ["mode", { difficulty: "easy", mode: "other" }],
  ])("rejects an unknown %s", async (_name, body) => {
    expect((await post("/rounds", body)).status).toBe(400);
  });

  test("gives practice one story", async () => {
    const { stories } = await startRound({ mode: "practice", difficulty: "hard" });
    expect(stories).toHaveLength(1);
    expect(DEFAULT_STORIES.hard).toContainEqual(stories[0]);
  });

  test("gives a speed test enough words to outlast the clock", async () => {
    topia.dataObject = { speedTestSeconds: 120, standings: {}, stories: CUSTOM };
    const { seconds, stories } = await startRound();
    expect(seconds).toBe(120);
    expect(stories.flatMap(({ text }: Story) => getWords(text)).length).toBeGreaterThanOrEqual(600);
  });

  test("doesn't start with the previous story when there is another", async () => {
    const [{ title: previousTitle }] = DEFAULT_STORIES.easy;
    for (let i = 0; i < 20; i++) {
      expect((await startRound({ previousTitle })).stories[0].title).not.toBe(previousTitle);
    }
  });
});

describe("POST /rounds/complete", () => {
  beforeEach(() => {
    topia.dataObject = { speedTestSeconds: 60, standings: {}, stories: CUSTOM };
  });

  test("scores a speed test and saves it", async () => {
    const res = await play();
    expect(res.body).toMatchObject({
      success: true,
      displayName: "Ada",
      result: { words: 10, accuracy: 100 },
      missedWords: [],
      isNewBest: true,
      isRanked: true,
      seconds: 60,
    });
    expect(res.body.leaderboards.easy.me).toMatchObject({ rank: 1, name: "Ada", words: 10 });
    expect(topia.dataObject.standings).toEqual({ s60: { easy: { "profile-1": "Ada|10|100" } } });
    expect(topia.triggerParticle).toHaveBeenCalledTimes(1);
  });

  test.each([
    ["corrected mistakes", { keystrokes: 100 }, { words: 10, accuracy: 50 }, []],
    ["a wrong word", { typed: ["alpha", "brxvo"], keystrokes: 10 }, { words: 1, accuracy: 90 }, ["bravo"]],
    [
      "a word skipped after one letter",
      { typed: ["alpha", "b"], keystrokes: 6 },
      { words: 1, accuracy: 60 },
      ["bravo"],
    ],
    ["an unfinished last word", { typed: ["alpha"], current: "br", keystrokes: 7 }, { words: 1, accuracy: 100 }, []],
    [
      "a last word without its space",
      { typed: ["alpha"], current: "bravo", keystrokes: 10 },
      { words: 2, accuracy: 100 },
      [],
    ],
    ["a keystroke count that is too low", { keystrokes: 1 }, { words: 10, accuracy: 100 }, []],
    ["nothing typed", { typed: [], keystrokes: 0 }, { words: 0, accuracy: 0 }, []],
  ])("scores %s", async (_name, attempt, result, missedWords) => {
    expect((await play(attempt)).body).toMatchObject({ result, missedWords });
  });

  test("doesn't save a score of zero", async () => {
    expect((await play({ typed: ["zzzzz"], keystrokes: 5 })).body.isNewBest).toBe(false);
    expect(topia.dataObject.standings).toEqual({});
  });

  test("keeps the best result, using accuracy to break ties", async () => {
    const best = () => topia.dataObject.standings.s60.easy["profile-1"];
    await play({ keystrokes: 100 });
    expect((await play({ typed: WORDS.slice(0, 5) })).body.isNewBest).toBe(false);
    expect(best()).toBe("Ada|10|50");
    expect((await play()).body.isNewBest).toBe(true);
    expect(best()).toBe("Ada|10|100");
    expect((await play()).body.isNewBest).toBe(false);
  });

  test("keeps separate standings for each level and length", async () => {
    topia.dataObject.stories = { easy: CUSTOM.easy, medium: CUSTOM.easy };
    await play();
    await play({ difficulty: "medium" });
    topia.dataObject.speedTestSeconds = 30;
    await play({ waitMs: 31_000 });
    expect(Object.keys(topia.dataObject.standings.s60)).toEqual(["easy", "medium"]);
    expect(Object.keys(topia.dataObject.standings.s30)).toEqual(["easy"]);
  });

  test("uses the length the round started with, even if an admin changes it", async () => {
    const { token } = await startRound();
    topia.dataObject.speedTestSeconds = 30;
    now += 61_000;
    const res = await post("/rounds/complete", { token, typed: WORDS, current: "", keystrokes: 50 });
    expect(res.body.seconds).toBe(60);
    expect(Object.keys(topia.dataObject.standings)).toEqual(["s60"]);
  });

  test("scores practice without a time limit, and never saves it", async () => {
    const res = await play({ mode: "practice", waitMs: 3 * 60 * 60_000 });
    expect(res.body).toMatchObject({ result: { words: 10 }, isNewBest: false, isRanked: false });
    expect(res.body).not.toHaveProperty("leaderboards");
    expect(topia.dataObject.standings).toEqual({});
    expect(topia.triggerParticle).not.toHaveBeenCalled();
  });

  test("cleans the separator out of display names", async () => {
    topia.visitor.displayName = "Ada|999|999";
    await play();
    expect(topia.dataObject.standings.s60.easy["profile-1"]).toBe("Ada 999 999|10|100");
  });

  test("scores a player without a profile but doesn't save them", async () => {
    topia.visitor = { displayName: "Guest" };
    const { token } = await startRound();
    now += 61_000;
    const body = { token, typed: WORDS, current: "", keystrokes: 50 };
    const res = await post("/rounds/complete", body, { ...credentials, profileId: "" });
    expect(res.body).toMatchObject({ isRanked: false, isNewBest: false, result: { words: 10 } });
    expect(topia.dataObject.standings).toEqual({});
  });

  test.each([
    ["a round sent before its time is up", { waitMs: 40_000 }],
    ["an impossible speed", { typed: Array(300).fill("alpha"), keystrokes: 1500 }],
    ["words that aren't a list", { typed: TEXT }],
    ["words that aren't text", { typed: [1, 2] }],
    ["blank words", { typed: ["alpha", ""] }],
    ["more words than the round had", { typed: Array(1000).fill("a") }],
    ["a missing keystroke count", { keystrokes: undefined }],
    ["a missing current word", { current: undefined }],
  ])("rejects %s", async (_name, attempt) => {
    expect((await play(attempt)).status).toBe(400);
    expect(topia.dataObject.standings).toEqual({});
  });

  test("rejects tampered, borrowed and expired rounds", async () => {
    const { token } = await startRound();
    const [body, signature] = token.split(".");
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    const forged = Buffer.from(JSON.stringify({ ...payload, issuedAt: 0 })).toString("base64url");
    const attempt = { typed: WORDS, current: "", keystrokes: 50 };

    now += 61_000;
    for (const bad of [undefined, "nonsense", `${forged}.${signature}`]) {
      expect((await post("/rounds/complete", { ...attempt, token: bad })).status).toBe(400);
    }
    expect((await post("/rounds/complete", { ...attempt, token }, { ...credentials, visitorId: 2 })).status).toBe(400);

    now += 31 * 60_000;
    expect((await post("/rounds/complete", { ...attempt, token })).status).toBe(400);
  });

  test("reports a failed save", async () => {
    const { token } = await startRound();
    now += 61_000;
    topia.updateDataObject.mockRejectedValue(new Error("Topia is down"));
    const res = await post("/rounds/complete", { token, typed: WORDS, current: "", keystrokes: 50 });
    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ success: false, message: "Your score could not be saved. Try another round." });
  });
});

describe("admin routes", () => {
  const put = (path: string, body: object) => request(app).put(`/api/admin${path}`).query(credentials).send(body);
  const putStories = (stories: unknown) => put("/stories", { stories });

  test("refuse players who aren't admins", async () => {
    const stored = { speedTestSeconds: 60, standings: { s60: { easy: { a: "A|1|100" } } } };
    topia.dataObject = structuredClone(stored);
    expect((await putStories(CUSTOM)).status).toBe(403);
    expect((await put("/settings", { seconds: 30 })).status).toBe(403);
    expect((await post("/admin/reset-leaderboard")).status).toBe(403);
    expect(topia.dataObject).toEqual(stored);
  });

  test("change the speed test length and return its standings", async () => {
    topia.visitor.isAdmin = true;
    topia.dataObject = { speedTestSeconds: 60, standings: { s30: { easy: { a: "A|7|100" } } } };
    const res = await put("/settings", { seconds: 30 });
    expect(res.body).toMatchObject({ seconds: 30, leaderboards: { easy: { top: [{ name: "A", words: 7 }] } } });
    expect(topia.dataObject.speedTestSeconds).toBe(30);
    expect((await put("/settings", { seconds: 45 })).status).toBe(400);
    expect((await put("/settings", { seconds: "30" })).status).toBe(400);
  });

  test("save cleaned stories", async () => {
    topia.visitor.isAdmin = true;
    const easy = `\n  It\u2019s   a \u201Cheadline\u201D \u{1F600} \r\n${TEXT}\r\n${TEXT}  \r\n \r\n\r\nSecond\n${TEXT}\n`;
    const res = await putStories({ ...CUSTOM, easy });
    const expected = `It's a "headline"\n${TEXT} ${TEXT}\n\nSecond\n${TEXT}`;
    expect(res.body.customStories.easy).toBe(expected);
    expect(topia.dataObject.stories.easy).toBe(expected);
  });

  test.each([
    ["are missing a story", { ...CUSTOM, easy: "Only a headline" }],
    ["are too short", { ...CUSTOM, easy: "Headline\nshort" }],
    ["are too long", { ...CUSTOM, easy: `Headline\n${"word ".repeat(400)}` }],
    ["have a long headline", { ...CUSTOM, easy: `${"x".repeat(81)}\n${TEXT}` }],
    ["are too many", { ...CUSTOM, easy: Array(11).fill(`Headline\n${TEXT}`).join("\n\n") }],
    ["aren't text", { ...CUSTOM, easy: [] }],
    ["aren't there", undefined],
  ])("reject stories that %s", async (_name, stories) => {
    topia.visitor.isAdmin = true;
    const res = await putStories(stories);
    expect(res.status).toBe(400);
    expect(res.body.message).toEqual(expect.any(String));
  });

  test("reset every length's scores and keep the settings", async () => {
    topia.visitor.isAdmin = true;
    topia.dataObject = {
      speedTestSeconds: 30,
      standings: { s30: { easy: { a: "A|1|100" } }, s60: { hard: { a: "A|1|100" } } },
      stories: CUSTOM,
    };
    const res = await post("/admin/reset-leaderboard");
    expect(res.body.leaderboards.easy.top).toEqual([]);
    expect(topia.dataObject).toMatchObject({ speedTestSeconds: 30, stories: CUSTOM });
    expect(JSON.stringify(topia.dataObject.standings)).not.toContain("A|1|100");
  });
});

test("the built-in stories follow the rules for admin stories, and can be typed on a plain keyboard", () => {
  for (const difficulty of DIFFICULTIES) {
    const text = DEFAULT_STORIES[difficulty].map((story) => `${story.title}\n${story.text}`).join("\n\n");
    expect(validateStories({ easy: "", medium: "", hard: "", [difficulty]: text })).toEqual({
      stories: { easy: "", medium: "", hard: "", [difficulty]: text },
    });
    expect(text).toMatch(/^[\x20-\x7E\n]+$/);
  }
});
