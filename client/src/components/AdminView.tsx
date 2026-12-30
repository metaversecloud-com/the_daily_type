import { FormEvent, useContext, useState } from "react";

// components
import { ChoicePicker, ConfirmationModal } from "@/components";

// context
import { GlobalDispatchContext, GlobalStateContext } from "@/context/GlobalContext";
import { ErrorType } from "@/context/types";

// utils
import { backendAPI, DIFFICULTY_DETAILS, setErrorMessage, setGameState } from "@/utils";
import { DIFFICULTIES, GameState, SPEED_TEST_LENGTHS, SpeedTestLength, STORY_LIMITS } from "@shared/types/TypingGame";

export const AdminView = () => {
  const dispatch = useContext(GlobalDispatchContext);
  const { customStories, seconds } = useContext(GlobalStateContext);

  const [stories, setStories] = useState(() => customStories ?? { easy: "", medium: "", hard: "" });
  const [status, setStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);

  const save = async (request: Promise<{ data: Partial<GameState> }>, successMessage: string) => {
    setIsSaving(true);
    setStatus("");
    try {
      const { data } = await request;
      setGameState(dispatch, data);
      if (data.customStories) setStories(data.customStories);
      setStatus(successMessage);
    } catch (error) {
      setErrorMessage(dispatch, error as ErrorType);
      window.scrollTo({ top: 0 });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeLength = (value: SpeedTestLength) =>
    save(backendAPI.put("/admin/settings", { seconds: value }), `Speed tests are now ${value} seconds.`);

  const handleSaveStories = (event: FormEvent) => {
    event.preventDefault();
    save(backendAPI.put("/admin/stories", { stories }), "Stories saved.");
  };

  const handleReset = () => {
    setIsConfirmingReset(false);
    save(backendAPI.post("/admin/reset-leaderboard"), "Standings reset.");
  };

  return (
    <div className="tg-admin">
      <section>
        <h2>Speed test</h2>
        <ChoicePicker
          name="seconds"
          legend="Length in seconds"
          choices={SPEED_TEST_LENGTHS.map((value) => ({ value, label: String(value) }))}
          value={seconds}
          onChange={handleChangeLength}
        />
        <p className="tg-note">Each length keeps its own standings, so changing it never mixes or deletes scores.</p>
      </section>

      <form onSubmit={handleSaveStories}>
        <h2>Your own stories</h2>
        <p className="tg-note" id="stories-help">
          Put the headline on the first line and the story right below it. Leave a blank line before the next story. You
          can add up to {STORY_LIMITS.maxPerDifficulty} per level, each {STORY_LIMITS.minText} to{" "}
          {STORY_LIMITS.maxText.toLocaleString()} characters. An empty level uses the built-in stories.
        </p>
        {DIFFICULTIES.map((difficulty) => (
          <div key={difficulty}>
            <label htmlFor={`stories-${difficulty}`}>{DIFFICULTY_DETAILS[difficulty].label}</label>
            <textarea
              id={`stories-${difficulty}`}
              className="tg-editor"
              rows={5}
              aria-describedby="stories-help"
              value={stories[difficulty]}
              onChange={(event) => setStories({ ...stories, [difficulty]: event.target.value })}
            />
          </div>
        ))}
        <button type="submit" className="tg-btn tg-btn-primary" disabled={isSaving}>
          Save stories
        </button>
      </form>

      <section>
        <h2>Standings</h2>
        <p className="tg-note">Clear every score, for every level and length. Useful before a new class.</p>
        <button type="button" className="tg-btn" disabled={isSaving} onClick={() => setIsConfirmingReset(true)}>
          Reset standings
        </button>
      </section>

      <p className="tg-status" role="status">
        {status}
      </p>

      {isConfirmingReset && (
        <ConfirmationModal
          title="Reset the standings?"
          message="This permanently deletes every score for this copy of the game."
          confirmLabel="Reset"
          onConfirm={handleReset}
          onClose={() => setIsConfirmingReset(false)}
        />
      )}
    </div>
  );
};

export default AdminView;
