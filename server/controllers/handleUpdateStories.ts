import { Request, Response } from "express";
import { errorHandler, getCredentials, getDroppedAsset, getVisitor, validateStories } from "@utils/index.js";

export const handleUpdateStories = async (req: Request, res: Response) => {
  try {
    const credentials = getCredentials(req.query);
    const { isAdmin } = await getVisitor(credentials);
    if (!isAdmin) return res.status(403).json({ success: false, message: "Only admins can change the stories." });

    const validation = validateStories(req.body.stories);
    if ("message" in validation) return res.status(400).json({ success: false, message: validation.message });

    const droppedAsset = await getDroppedAsset(credentials);
    await droppedAsset.updateDataObject({ stories: validation.stories }, {});

    return res.json({ success: true, customStories: validation.stories });
  } catch (error) {
    return errorHandler({ error, functionName: "handleUpdateStories", message: "Error saving the stories", req, res });
  }
};
