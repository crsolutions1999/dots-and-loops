import { useEffect, useState } from "react";
import { Animated, Easing, Pressable, Text, useWindowDimensions, View } from "react-native";
import { Button, s } from "./ui";
import { boxDelay, DRAW_MS, useDrawDelays, useLatestLines } from "./useDrawDelays";

// Goes from 0 to 1 once. With no delay (an old line or box) it starts at 1.
function useProgress(delay, duration) {
  const [progress] = useState(() => new Animated.Value(delay === undefined ? 1 : 0));
  useEffect(() => {
    if (delay === undefined) return;
    Animated.timing(progress, { toValue: 1, delay, duration, easing: Easing.linear, useNativeDriver: false }).start();
  }, []);
  return progress;
}

// The coloured stroke that grows along an empty line
function Ink({ down, delay, style }) {
  const progress = useProgress(delay, DRAW_MS);
  const length = progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  return <Animated.View style={[s.ink, style, down ? { width: "100%", height: length } : { height: "100%", width: length }]} />;
}

// Yellow highlighter border on a line: blinks 3 times, then stays
function Glow({ delay }) {
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const fade = (toValue) => Animated.timing(opacity, { toValue, duration: 350, useNativeDriver: false });
    const blinks = Animated.sequence([
      Animated.delay(delay),
      fade(1), fade(0), fade(1), fade(0), fade(1),
    ]);
    blinks.start();
    return () => blinks.stop();
  }, []);
  return <Animated.View pointerEvents="none" style={[s.glow, { opacity }]} />;
}

function Mark({ delay, style, children }) {
  const opacity = useProgress(delay, 300);
  return <Animated.Text style={[style, { opacity }]}>{children}</Animated.Text>;
}

export default function Game({ game, userId, act }) {
  const isUser2 = userId === game.user2Id; // only user2 can accept and start
  const myTurn = game.turnUserId === userId;
  const delays = useDrawDelays(game.board);
  const latest = useLatestLines(game.board, isUser2 ? "x" : "o");

  // Square board that follows the screen (40 = the screen's left and right padding)
  const { width, height } = useWindowDimensions();
  const boardSize = Math.min(width - 40, height * 0.75);
  const lineSize = Math.max(10, boardSize * 0.025); // dot size and line thickness
  const markSize = boardSize / 22; // x and o inside a box

  function message() {
    if (game.status === "pending") return isUser2 ? "You have been challenged." : `Waiting for ${game.user2Name} to accept.`;
    if (game.status === "accepted") return isUser2 ? "Ready when you are." : `Waiting for ${game.user2Name} to start.`;
    if (game.status === "in_progress") return myTurn ? "Your turn." : "Waiting for the other player.";
    if (game.winnerId === null) return "It’s a draw.";
    return game.winnerId === userId ? "You won!" : "You lost.";
  }

  return (
    <View style={{ gap: 12 }}>
      <Text style={s.text}>
        {game.user2Name} is <Text style={s.x}>x</Text>, {game.user1Name} is <Text style={s.o}>o</Text>
      </Text>
      <Text style={s.heading}>{message()}</Text>
      {isUser2 && game.status === "pending" && <Button title="Accept" onPress={() => act(`games/${game.id}/accept`)} />}
      {isUser2 && game.status === "accepted" && <Button title="Start game" onPress={() => act(`games/${game.id}/start`)} />}
      <Text style={s.text}>x: {game.boxes.filter(b => b === "x").length} boxes, o: {game.boxes.filter(b => b === "o").length} boxes</Text>
      <View style={[s.board, { width: boardSize, height: boardSize }]}>
        {Array.from({ length: 19 }, (_, y) => (
          <View key={y} style={[s.boardRow, y % 2 ? s.tall : { height: lineSize }]}>
            {Array.from({ length: 19 }, (_, x) => {
              const size = x % 2 ? s.wide : { width: lineSize };
              if (y % 2 === 0 && x % 2 === 0) return <View key={x} style={[size, s.dot]} />;
              if (y % 2 && x % 2) {
                const box = ((y - 1) / 2) * 9 + (x - 1) / 2;
                const owner = game.boxes[box];
                return (
                  <View key={x} style={[size, s.center]}>
                    {!!owner && <Mark delay={boxDelay(delays, box)} style={[s.mark, { fontSize: markSize }, owner === "x" ? s.x : s.o]}>{owner}</Mark>}
                  </View>
                );
              }
              const i = y % 2 ? 90 + ((y - 1) / 2) * 10 + x / 2 : (y / 2) * 9 + (x - 1) / 2;
              const mark = game.board[i];
              return <Pressable key={x} hitSlop={5} disabled={!myTurn || mark !== ""}
                accessibilityLabel={`Line ${i + 1}: ${mark || "empty"}`}
                style={[size, s.line]}
                onPress={() => act(`games/${game.id}/moves`, { position: i })}>
                {!!mark && <Ink down={y % 2 === 1} delay={delays[i]} style={mark === "x" ? s.lineX : s.lineO} />}
                {latest.has(i) && <Glow delay={(delays[i] ?? 0) + DRAW_MS} />}
              </Pressable>;
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
