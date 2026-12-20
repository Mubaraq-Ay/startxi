import assert from "node:assert/strict";
import { test } from "node:test";
import { graphicFormats } from "../lib/graphic-formats.ts";
import { captureProject, projectRoster } from "../lib/lineup-project.ts";

test("project snapshots retain the lineup and omit unused squad photos", () => {
  const team = {
    id: "team", name: "Campus FC", badge: "badge", players: [
      { id: "starter", number: 7 }, { id: "sub", number: 12 }, { id: "unused", number: 3 },
    ],
  };
  const snapshot = captureProject(team, { slots: [{ playerId: "starter" }], substitutes: ["sub"] });
  assert.deepEqual(snapshot.players.map(({ id }) => id), ["starter", "sub"]);
  assert.equal(snapshot.badge, "badge");
  assert.equal(team.players.length, 3);
  assert.deepEqual(projectRoster(undefined, snapshot), snapshot);
  assert.equal(projectRoster(team, snapshot).players.length, 3);
  const changedTeam = { ...team, players: [{ id: "replacement", number: 7 }] };
  assert.deepEqual(projectRoster(changedTeam, snapshot).players.map(({ id }) => id), ["starter", "sub"]);
});

test("PNG target dimensions match all three graphic ratios", () => {
  for (const [format, { width, height }] of Object.entries(graphicFormats)) {
    const [horizontal, vertical] = format.split(":").map(Number);
    assert.equal(width * vertical, height * horizontal);
    assert.equal(width, 2160);
  }
});
