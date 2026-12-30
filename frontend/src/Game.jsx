import { boxDelay, DRAW_MS, useDrawDelays, useLatestLines } from "./useDrawDelays.js";

export default function Game({ game, userId, act }) {
  const delays = useDrawDelays(game.board);
  const isUser2 = userId === game.user2Id; // only user2 can accept and start
  const myTurn = game.turnUserId === userId;
  const latest = useLatestLines(game.board, isUser2 ? "x" : "o");

  function message() {
    if (game.status === "pending") return isUser2 ? "You have been challenged." : `Waiting for ${game.user2Name} to accept.`;
    if (game.status === "accepted") return isUser2 ? "Ready when you are." : `Waiting for ${game.user2Name} to start.`;
    if (game.status === "in_progress") return myTurn ? "Your turn." : "Waiting for the other player.";
    if (game.winnerId === null) return "It’s a draw.";
    return game.winnerId === userId ? "You won!" : "You lost.";
  }

  return (
    <section>
      <p>{game.user2Name} is <b className="x">x</b>, {game.user1Name} is <b className="o">o</b></p>
      <p role="status"><strong>{message()}</strong></p>

      {isUser2 && game.status === "pending" && <button onClick={() => act(`games/${game.id}/accept`)}>Accept</button>}
      {isUser2 && game.status === "accepted" && <button onClick={() => act(`games/${game.id}/start`)}>Start game</button>}

      <p>x: {game.boxes.filter(b => b === "x").length} boxes, o: {game.boxes.filter(b => b === "o").length} boxes</p>

      <div className="board">
        {Array.from({ length: 361 }, (_, n) => {
          const y = Math.floor(n / 19), x = n % 19;
          if (y % 2 === 0 && x % 2 === 0) return <span key={n} className="dot" />;
          if (y % 2 && x % 2) {
            const box = ((y - 1) / 2) * 9 + (x - 1) / 2;
            const owner = game.boxes[box];
            const wait = boxDelay(delays, box);
            return (
              <b key={n} className={owner}>
                {owner && <span className={wait === undefined ? undefined : "appear"} style={{ animationDelay: `${wait}ms` }}>{owner}</span>}
              </b>
            );
          }
          const i = y % 2 ? 90 + ((y - 1) / 2) * 10 + x / 2 : (y / 2) * 9 + (x - 1) / 2;
          const mark = game.board[i];
          return (
            <button key={n} className={mark ? `line ${mark}${latest.has(i) ? " latest" : ""}` : "line"}
              style={latest.has(i) ? { animationDelay: `${(delays[i] ?? 0) + DRAW_MS}ms` } : undefined} aria-label={`Line ${i + 1}: ${mark || "empty"}`}
              disabled={!myTurn || mark !== ""} onClick={() => act(`games/${game.id}/moves`, { position: i })}>
              {mark && (
                <span className={`ink ${y % 2 ? "down" : "across"}${i in delays ? " draw" : ""}`}
                  style={{ animationDuration: `${DRAW_MS}ms`, animationDelay: `${delays[i]}ms` }} />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
