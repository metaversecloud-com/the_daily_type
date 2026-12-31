import { useContext, useEffect, useState } from "react";

// components
import { ChoicePicker, Leaderboard, OctopusReporter, PageContainer, RoundResult, TypingRound } from "@/components";

// context
import { GlobalDispatchContext, GlobalStateContext } from "@/context/GlobalContext";
import { ErrorType } from "@/context/types";

// utils
import { backendAPI, DIFFICULTY_DETAILS, setErrorMessage, setGameState } from "@/utils";
import { Attempt, CompletedRound, DIFFICULTIES, Difficulty, Mode, Round } from "@shared/types/TypingGame";

export const Home = () => {
  const dispatch = useContext(GlobalDispatchContext);
  const { hasInteractiveParams, leaderboards, seconds } = useContext(GlobalStateContext);

  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [mode, setMode] = useState<Mode>("speed");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [round, setRound] = useState<Round | null>(null);
  const [restarts, setRestarts] = useState(0);
  const [previousTitle, setPreviousTitle] = useState<string>();
  const [completedRound, setCompletedRound] = useState<CompletedRound | null>(null);

  useEffect(() => {
    if (hasInteractiveParams) {
      backendAPI
        .get("/game-state")
        .then((response) => setGameState(dispatch, response.data))
        .catch((error) => setErrorMessage(dispatch, error as ErrorType))
        .finally(() => setIsLoading(false));
    }
  }, [hasInteractiveParams]);

  const handleStart = async (nextMode: Mode) => {
    setIsStarting(true);
    setMode(nextMode);
    try {
      const { data } = await backendAPI.post("/rounds", { difficulty, mode: nextMode, previousTitle });
      setErrorMessage(dispatch, "");
      setCompletedRound(null);
      setPreviousTitle(data.stories[0].title);
      setRound(data);
      window.scrollTo({ top: 0 });
    } catch (error) {
      setErrorMessage(dispatch, error as ErrorType);
    } finally {
      setIsStarting(false);
    }
  };

  const handleFinish = async (attempt: Attempt) => {
    try {
      const { data } = await backendAPI.post("/rounds/complete", { token: round?.token, ...attempt });
      setGameState(dispatch, data);
      setCompletedRound(data);
    } catch (error) {
      console.error(error);
      const { message } = (error as { response?: { data?: { message?: string } } }).response?.data ?? {};
      setErrorMessage(dispatch, message ?? "Your score couldn't be saved. Check your connection and try again.");
    } finally {
      setRound(null);
      window.scrollTo({ top: 0 });
    }
  };

  const renderContent = () => {
    if (round) {
      return (
        <TypingRound
          key={`${round.token}-${restarts}`}
          round={round}
          onFinish={handleFinish}
          onQuit={() => setRound(null)}
          // Practice repeats the same story. A speed test gets a fresh one, so nobody can rehearse it.
          onRestart={() => (round.mode === "practice" ? setRestarts(restarts + 1) : handleStart("speed"))}
        />
      );
    }

    if (completedRound) {
      return (
        <RoundResult
          difficulty={difficulty}
          isStarting={isStarting}
          round={completedRound}
          onChangeLevel={() => setCompletedRound(null)}
          onPlayAgain={() => handleStart(mode)}
          onTrySpeedTest={() => handleStart("speed")}
        />
      );
    }

    if (!leaderboards || !seconds) return null;

    return (
      <div className="tg-front">
        <div className="tg-front-main">
          <section className="tg-lead">
            <div>
              <h2>Reporter wanted. Fast fingers a plus.</h2>
              <p>
                {mode === "speed"
                  ? `Type as much of the story as you can before the ${seconds}-second deadline.`
                  : "Type the whole story at your own pace. No clock, no scores."}
              </p>
            </div>
            <OctopusReporter />
          </section>
          <ChoicePicker
            name="mode"
            legend="How do you want to play?"
            choices={[
              { value: "speed", label: "Speed test", description: `Beat the ${seconds}-second deadline` },
              { value: "practice", label: "Practice", description: "Take all the time you need" },
            ]}
            value={mode}
            onChange={setMode}
          />
          <ChoicePicker
            name="difficulty"
            legend="Pick a level"
            choices={DIFFICULTIES.map((value) => ({ value, ...DIFFICULTY_DETAILS[value] }))}
            value={difficulty}
            onChange={setDifficulty}
          />
          <button
            type="button"
            className="tg-btn tg-btn-primary"
            disabled={isStarting}
            onClick={() => handleStart(mode)}
          >
            Start typing <span aria-hidden="true">→</span>
          </button>
        </div>
        <Leaderboard difficulty={difficulty} leaderboard={leaderboards[difficulty]} seconds={seconds} />
      </div>
    );
  };

  return (
    <PageContainer isLoading={isLoading} headerText="The Daily Type" hideHeader={!!round}>
      <div className={`tg-level-${difficulty}`}>{renderContent()}</div>
    </PageContainer>
  );
};

export default Home;
