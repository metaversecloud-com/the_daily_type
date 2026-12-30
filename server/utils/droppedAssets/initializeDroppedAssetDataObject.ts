import { IDroppedAsset } from "../../types/DroppedAssetTypes.js";
import { DEFAULT_SPEED_TEST_LENGTH } from "@shared/types/TypingGame.js";
import { createEmptyStandings } from "../leaderboard.js";
import { standardizeError } from "../standardizeError.js";

export const initializeDroppedAssetDataObject = async (droppedAsset: IDroppedAsset) => {
  try {
    await droppedAsset.fetchDataObject();

    if (!droppedAsset.dataObject?.speedTestSeconds) {
      const lockId = `${droppedAsset.id}-${new Date(Math.round(new Date().getTime() / 60000) * 60000)}`;
      await droppedAsset
        .setDataObject(
          {
            ...droppedAsset.dataObject,
            speedTestSeconds: DEFAULT_SPEED_TEST_LENGTH,
            standings: createEmptyStandings(),
          },
          { lock: { lockId, releaseLock: true } },
        )
        .catch(() => console.warn("Unable to acquire lock, another process may be updating the data object"));

      await droppedAsset.fetchDataObject();
    }

    // Nothing stored comes back as undefined or null, so give callers an object to read from.
    droppedAsset.dataObject ??= {};
  } catch (error: any) {
    throw standardizeError(error);
  }
};
