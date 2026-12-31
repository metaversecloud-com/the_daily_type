import { DroppedAssetInterface } from "@rtsdk/topia";
import { Difficulty, SpeedTestLength, StoryText } from "@shared/types/TypingGame.js";

export type StandingsKey = `s${SpeedTestLength}`;

/** Best run per player: { [difficulty]: { [profileId]: "displayName|words|accuracy" } } */
export type Standings = Partial<Record<Difficulty, Record<string, string>>>;

export interface TypingGameDataObject {
  speedTestSeconds?: SpeedTestLength;
  /** Kept apart by speed test length, because scores from different lengths can't be compared. */
  standings?: Partial<Record<StandingsKey, Standings>>;
  stories?: Partial<StoryText>;
}

export interface IDroppedAsset extends DroppedAssetInterface {
  dataObject: TypingGameDataObject;
}
