import { useEffect, useState } from "react";
import { HubConnectionBuilder } from "@microsoft/signalr";
import { api, SERVER } from "./api";
import { Pressable, Text, TextInput, View } from "react-native";
import { Button, s } from "./ui";
import Game from "./Game";

const LEVELS = { easy: "Easy", medium: "Medium", hard: "Hard", too_hard: "Too hard" };

export default function Lobby({ user, onLogout }) {
  const [games, setGames] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [opponent, setOpponent] = useState("");
  const [error, setError] = useState("");
  const [level, setLevel] = useState("medium");

  // Add a new game, or replace the old copy of it (newest first)
  function upsert(game) {
    setGames((list) => [game, ...list.filter((g) => g.id !== game.id)].sort((a, b) => b.id - a.id));
  }

  function fail(e) {
    if (e.status === 401) onLogout();
    else setError(e.message);
  }

  useEffect(() => {
    const load = () => api("games", { token: user.token }).then((list) => list.forEach(upsert)).catch(fail);

    const hub = new HubConnectionBuilder()
      .withUrl(`${SERVER}/hub`, { accessTokenFactory: () => user.token })
      .withAutomaticReconnect()
      .build();
    hub.on("gameUpdated", upsert);
    hub.onreconnected(load); // catch up on anything missed

    const started = hub.start().then(load).catch(() => {
      load();
      setError("Live updates are off. Reopen the app to reconnect.");
    });

    return () => { started.finally(() => hub.stop()); };
  }, [user.token]);

  // Run an action; the server replies with the updated game
  async function act(path, body) {
    setError("");
    try {
      const game = await api(path, { token: user.token, method: "POST", body });
      upsert(game);
      setSelectedId(game.id);
      return true;
    } catch (e) {
      fail(e);
      return false;
    }
  }

  async function challenge() {
    if (await act("games", { opponent })) setOpponent("");
  }

  const selected = games.find((g) => g.id === selectedId);
  const other = (g) => (g.user1Id === user.userId ? g.user2Name : g.user1Name);

  return (
    <>
      <View style={s.row}>
        <Text style={s.text}>Playing as <Text style={s.bold}>{user.username}</Text></Text>
        <Button title="Log out" plain onPress={onLogout} />
      </View>
      <View style={s.row}>
        <TextInput style={[s.input, s.grow]} accessibilityLabel="Opponent’s username" placeholder="Opponent’s username"
          placeholderTextColor="#777" value={opponent} onChangeText={setOpponent} autoCapitalize="none" autoCorrect={false} />
        <Button title="Challenge" onPress={challenge} />
      </View>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        {Object.entries(LEVELS).map(([key, name]) => <Button key={key} title={name} plain={key !== level} onPress={() => setLevel(key)} />)}
      </View>
      <Button title="Play computer" onPress={() => act(`games/computer?level=${level}`)} />
      {!!error && <Text style={s.error}>{error}</Text>}

      {selected && <Game key={selected.id} game={selected} userId={user.userId} act={act} />}

      <Text style={s.heading}>Your games</Text>
      {games.length === 0 && <Text style={s.text}>No games yet. Play the computer or challenge someone above.</Text>}
      {games.map((g) => (
        <Pressable key={g.id} style={[s.item, g.id === selectedId && s.on]} onPress={() => setSelectedId(g.id)}>
          <Text style={s.text}>Game {g.id} with {other(g)}{other(g) === "computer" && ` (${LEVELS[g.level]})`}</Text>
          <Text style={s.text}>{g.status.replace("_", " ")}</Text>
        </Pressable>
      ))}
    </>
  );
}
