import { useRef, useState } from "react";

export const DRAW_MS = 800; // time to draw one line; make it bigger to go slower

// Which lines appeared since this game was opened, and when each starts drawing.
// Several can arrive at once (yours, then the computer's), so they take turns.
export function useDrawDelays(board) {
  const [alreadyDrawn] = useState(() => new Set(board.flatMap((mark, i) => (mark ? [i] : []))));
  const delays = useRef({});

  board
    .map((mark, i) => ({ mark, i }))
    .filter(({ mark, i }) => mark && !alreadyDrawn.has(i) && !(i in delays.current))
    .sort((a, b) => b.mark.localeCompare(a.mark)) // "x" (you, against the computer) first
    .forEach(({ i }, turn) => { delays.current[i] = turn * DRAW_MS; });

  return delays.current;
}

// A box's letter waits for its last new line. Returns undefined for old boxes.
export function boxDelay(delays, box) {
  const r = Math.floor(box / 9), c = box % 9;
  const sides = [r * 9 + c, (r + 1) * 9 + c, 90 + r * 10 + c, 90 + r * 10 + c + 1];
  const waits = sides.filter((i) => i in delays).map((i) => delays[i]);
  return waits.length ? Math.max(...waits) + DRAW_MS : undefined;
}
