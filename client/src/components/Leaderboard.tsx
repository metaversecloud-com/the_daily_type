import { DIFFICULTY_DETAILS } from "@/utils";
import { Difficulty, LeaderboardEntry, LeaderboardView, SpeedTestLength } from "@shared/types/TypingGame";

const Row = ({ entry }: { entry: LeaderboardEntry }) => (
  <tr className={entry.isMe ? "tg-row-me" : undefined}>
    <td>{entry.rank}</td>
    <th scope="row" className="tg-name">
      {entry.name}
      {entry.isMe && " (you)"}
    </th>
    <td>{entry.words}</td>
    <td>{entry.accuracy}%</td>
  </tr>
);

export const Leaderboard = ({
  difficulty,
  leaderboard,
  seconds,
}: {
  difficulty: Difficulty;
  leaderboard: LeaderboardView;
  seconds: SpeedTestLength;
}) => {
  const { top, me } = leaderboard;
  const { label } = DIFFICULTY_DETAILS[difficulty];

  return (
    <section className="tg-standings">
      <h2>{label} standings</h2>
      <p className="tg-note">Correct words in {seconds} seconds</p>
      {top.length === 0 ? (
        <p>No scores yet. The first reporter to finish takes the top spot.</p>
      ) : (
        <table className="tg-table">
          <caption className="tg-sr-only">
            Best {seconds}-second scores for {label}, highest first
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <span aria-hidden="true">#</span>
                <span className="tg-sr-only">Rank</span>
              </th>
              <th scope="col" className="tg-name">
                Reporter
              </th>
              <th scope="col">Words</th>
              <th scope="col">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {top.map((entry) => (
              <Row key={entry.rank} entry={entry} />
            ))}
            {me && me.rank > top.length && <Row entry={me} />}
          </tbody>
        </table>
      )}
    </section>
  );
};

export default Leaderboard;
