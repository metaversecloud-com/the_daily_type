import { Request, Response } from "express";
import {
  createEmptyStandings,
  errorHandler,
  getCredentials,
  getDroppedAsset,
  getLeaderboards,
  getSpeedTestLength,
  getVisitor,
} from "@utils/index.js";

export const handleResetLeaderboard = async (req: Request, res: Response) => {
  try {
    const credentials = getCredentials(req.query);
    const { isAdmin } = await getVisitor(credentials);
    if (!isAdmin) return res.status(403).json({ success: false, message: "Only admins can reset the standings." });

    const droppedAsset = await getDroppedAsset(credentials);
    // setDataObject replaces the stored scores; an update could merge into them instead.
    await droppedAsset.setDataObject({ ...droppedAsset.dataObject, standings: createEmptyStandings() }, {});

    return res.json({
      success: true,
      leaderboards: getLeaderboards({}, getSpeedTestLength(droppedAsset.dataObject)),
    });
  } catch (error) {
    return errorHandler({
      error,
      functionName: "handleResetLeaderboard",
      message: "Error resetting the standings",
      req,
      res,
    });
  }
};
