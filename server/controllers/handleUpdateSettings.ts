import { Request, Response } from "express";
import { errorHandler, getCredentials, getDroppedAsset, getLeaderboards, getVisitor } from "@utils/index.js";
import { isSpeedTestLength, SPEED_TEST_LENGTHS } from "@shared/types/TypingGame.js";

export const handleUpdateSettings = async (req: Request, res: Response) => {
  try {
    const credentials = getCredentials(req.query);
    const { isAdmin, profileId } = await getVisitor(credentials);
    if (!isAdmin) return res.status(403).json({ success: false, message: "Only admins can change the settings." });

    const { seconds } = req.body;
    if (!isSpeedTestLength(seconds)) {
      return res.status(400).json({ success: false, message: `Choose ${SPEED_TEST_LENGTHS.join(", ")} seconds.` });
    }

    const droppedAsset = await getDroppedAsset(credentials);
    await droppedAsset.updateDataObject({ speedTestSeconds: seconds }, {});

    return res.json({
      success: true,
      seconds,
      leaderboards: getLeaderboards(droppedAsset.dataObject, seconds, profileId),
    });
  } catch (error) {
    return errorHandler({
      error,
      functionName: "handleUpdateSettings",
      message: "Error saving the settings",
      req,
      res,
    });
  }
};
