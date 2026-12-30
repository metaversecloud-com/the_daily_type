import { User, VisitorInterface } from "@rtsdk/topia";
import { Visitor } from "./topiaInit.js";
import { Credentials } from "../types/index.js";
import { standardizeError } from "./standardizeError.js";

/**
 * Fetches the visitor making the request. This app keeps no visitor data (best scores live on the key asset),
 * so there is no visitor data object to initialize.
 */
export const getVisitor = async (credentials: Credentials) => {
  try {
    const { urlSlug, visitorId } = credentials;

    const visitor = (await Visitor.get(visitorId, urlSlug, { credentials })) as VisitorInterface &
      Pick<User, "profileId">;
    if (!visitor) throw "Not in world";

    // Prefer Topia's record of who this is over the values in the query string.
    const profileId = visitor.profileId || credentials.profileId;
    const displayName = visitor.displayName || credentials.displayName || visitor.username || "Player";

    return {
      visitor,
      displayName,
      isAdmin: visitor.isAdmin ?? false,
      // Used inside a data object path, so anything that could change the path is treated as "no profile".
      profileId: profileId && /^[\w-]+$/.test(profileId) ? profileId : undefined,
    };
  } catch (error) {
    throw standardizeError(error);
  }
};
