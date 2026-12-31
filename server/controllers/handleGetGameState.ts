import { Request, Response } from "express";
import {
  errorHandler,
  getCredentials,
  getDroppedAsset,
  getLeaderboards,
  getSpeedTestLength,
  getVisitor,
} from "@utils/index.js";
import { GameState } from "@shared/types/TypingGame.js";

export const handleGetGameState = async (req: Request, res: Response) => {
  try {
    const credentials = getCredentials(req.query);
    const [{ dataObject }, { isAdmin, profileId }] = await Promise.all([
      getDroppedAsset(credentials),
      getVisitor(credentials),
    ]);

    const seconds = getSpeedTestLength(dataObject);
    const gameState: GameState = { isAdmin, seconds, leaderboards: getLeaderboards(dataObject, seconds, profileId) };
    if (isAdmin) gameState.customStories = { easy: "", medium: "", hard: "", ...dataObject.stories };

    return res.json({ success: true, ...gameState });
  } catch (error) {
    return errorHandler({ error, functionName: "handleGetGameState", message: "Error loading the game", req, res });
  }
};
