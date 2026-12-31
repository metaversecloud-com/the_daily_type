import { ActionType, InitialState, SET_ERROR, SET_GAME_STATE, SET_HAS_INTERACTIVE_PARAMS } from "./types";

const globalReducer = (state: InitialState, action: ActionType) => {
  const { type, payload } = action;
  switch (type) {
    case SET_HAS_INTERACTIVE_PARAMS:
      return {
        ...state,
        hasInteractiveParams: true,
      };
    case SET_GAME_STATE:
      return {
        ...state,
        // Some routes only return part of the state, so keep whatever they leave out.
        isAdmin: payload.isAdmin ?? state.isAdmin,
        seconds: payload.seconds ?? state.seconds,
        leaderboards: payload.leaderboards ?? state.leaderboards,
        customStories: payload.customStories ?? state.customStories,
        error: "",
      };
    case SET_ERROR:
      return {
        ...state,
        error: payload.error,
      };

    default: {
      throw new Error(`Unhandled action type: ${type}`);
    }
  }
};

export { globalReducer };
