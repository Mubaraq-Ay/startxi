import assert from "node:assert/strict";
import { test } from "node:test";
import { savePlayer } from "../lib/squad.ts";

const team = {
  id: "team",
  name: "Campus FC",
  category: "University",
  primary: "#10271f",
  secondary: "#d9fa74",
  badge: "",
  players: [],
};

const player = (id, number, role = "None") => ({
  id, name: "Player " + id, number, position: "Midfielder", role, photo: "",
});

test("rejects duplicate and invalid jersey numbers within a squad", () => {
  const squad = savePlayer(team, player("a", 7));
  assert.throws(() => savePlayer(squad, player("b", 7)), /already assigned/);
  assert.throws(() => savePlayer(squad, player("b", 0)), /1 to 99/);
  assert.throws(() => savePlayer(squad, player("b", 2.5)), /1 to 99/);
  assert.throws(() => savePlayer(squad, { ...player("b", 8), name: " " }), /player name/);
  assert.equal(savePlayer(team, player("b", 7)).players.length, 1);
});

test("editing a player preserves a single assignment and transfers captaincy", () => {
  let squad = savePlayer(team, player("a", 7, "Captain"));
  squad = savePlayer(squad, player("b", 3, "Vice-captain"));
  squad = savePlayer(squad, player("b", 3, "Captain"));
  assert.deepEqual(squad.players.map(({ id, number, role }) => [id, number, role]), [
    ["b", 3, "Captain"], ["a", 7, "None"],
  ]);

  squad = savePlayer(squad, player("a", 7, "Vice-captain"));
  squad = savePlayer(squad, player("c", 2, "Vice-captain"));
  assert.deepEqual(squad.players.map(({ id, role }) => [id, role]), [
    ["c", "Vice-captain"], ["b", "Captain"], ["a", "None"],
  ]);
});
