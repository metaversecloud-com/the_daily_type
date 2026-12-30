import { createHmac, timingSafeEqual } from "crypto";
import { Difficulty, Mode, SpeedTestLength } from "@shared/types/TypingGame.js";

/** Everything needed to score a round, signed so the server doesn't have to store it. */
export interface RoundTokenPayload {
  assetId: string;
  difficulty: Difficulty;
  issuedAt: number;
  mode: Mode;
  seconds: SpeedTestLength;
  /** Every story in the round, joined with spaces. */
  text: string;
  visitorId: number;
}

const sign = (body: string) => createHmac("sha256", process.env.INTERACTIVE_SECRET!).update(body).digest();

export const createRoundToken = (payload: RoundTokenPayload) => {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body).toString("base64url")}`;
};

/** Returns null when the token is malformed or wasn't signed by this server. */
export const readRoundToken = (token: unknown): RoundTokenPayload | null => {
  if (typeof token !== "string") return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = sign(body);
  const received = Buffer.from(signature, "base64url");
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

  return JSON.parse(Buffer.from(body, "base64url").toString());
};
