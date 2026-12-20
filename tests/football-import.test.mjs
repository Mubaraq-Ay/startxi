import assert from "node:assert/strict";
import { test } from "node:test";
import { createApiFootballProvider } from "../lib/football/api-football.ts";
import { importedClubId, makeImportedTeam, prepareImportedSquad } from "../lib/football/import-squad.ts";

const team = { id: 33, name: "Manchester United", country: "England", national: false };

test("club and squad lookups use fixed API-Football routes and normalize provider data", async () => {
  const requests = [];
  const provider = createApiFootballProvider("test-key", async (url, options) => {
    requests.push([url, options]);
    return Response.json({ errors: [], response: url.pathname === "/teams" ? [
      { team }, { team: { ...team, id: 34, national: true } }, { team },
    ] : [
      { team, players: [
        { id: 10, name: "Player One", number: 9, position: "Attacker", photo: "https://untrusted.example/item" },
        { id: 11, name: "Player Two", number: null },
        { id: 10, name: "Player One", number: 9, position: "Attacker" },
      ] },
    ] });
  });
  const [club] = await provider.searchClubs("manchester & united");
  assert.equal(club.country, "England");
  assert.equal(club.badge, "/api/football/media/team/33");
  assert.equal(requests[0][0].origin, "https://v3.football.api-sports.io");
  assert.equal(requests[0][0].searchParams.get("search"), "manchester & united");
  assert.equal(requests[0][1].headers["x-apisports-key"], "test-key");
  assert.equal(requests[0][1].redirect, "error");

  const squad = await provider.getSquad("33");
  assert.equal(requests[1][0].pathname, "/players/squads");
  assert.equal(requests[1][0].searchParams.get("team"), "33");
  assert.deepEqual(squad.players.map(({ number, position, photo }) => [number, position, photo]), [
    [9, "Forward", "/api/football/media/player/10"],
    [null, "Unspecified", "/api/football/media/player/11"],
  ]);
});

test("provider quota errors remain actionable without exposing raw upstream details", async () => {
  const provider = createApiFootballProvider("private", async () =>
    Response.json({ errors: { requests: "upstream private detail" }, response: [] }));
  await assert.rejects(provider.searchClubs("club"), (error) => error.status === 429 && !error.message.includes("private"));
});

test("import preserves unique official numbers and fills number gaps deterministically", () => {
  const club = { id: "33", name: team.name, country: "England", national: false, badge: "" };
  const player = (id, number) => ({ id, name: id, number, position: "Forward", photo: "" });
  const squad = { club, players: [player("a", null), player("b", 1), player("c", 1), player("d", 9)] };
  const result = prepareImportedSquad(squad);
  assert.deepEqual(result.players.map(({ id, number }) => [id, number]), [["a", 2], ["b", 1], ["c", 3], ["d", 9]]);
  assert.equal(result.provisional, 2);
  assert.equal(result.omitted, 0);
  const local = makeImportedTeam(squad, "local-badge", result.players.map((entry) => ({ ...entry, role: "None" })));
  assert.equal(local.id, importedClubId("33"));
  assert.equal(local.badge, "local-badge");
  assert.deepEqual(local.players.map(({ number }) => number), [1, 2, 3, 9]);
});
