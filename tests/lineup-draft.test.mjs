import assert from "node:assert/strict";
import { test } from "node:test";
import { assignPlayer, makeSlots } from "../lib/formations.ts";
import { addSubstitute, updateBenchForAssignment } from "../lib/lineup-draft.ts";

test("the bench rejects starters, empty entries and duplicate substitutes", () => {
  const slots = assignPlayer(makeSlots("4-3-3"), 0, "starter");
  const bench = addSubstitute(slots, [], "sub");
  assert.deepEqual(bench, ["sub"]);
  assert.equal(addSubstitute(slots, bench, "sub"), bench);
  assert.equal(addSubstitute(slots, bench, "starter"), bench);
  assert.equal(addSubstitute(slots, bench, ""), bench);
});

test("promoting a substitute exchanges them with the displaced starter", () => {
  const slots = assignPlayer(makeSlots("4-3-3"), 0, "starter");
  const bench = ["backup", "sub"];
  assert.deepEqual(updateBenchForAssignment(slots, bench, 0, "sub"), ["backup", "starter"]);
  assert.deepEqual(updateBenchForAssignment(slots, bench, 1, "sub"), ["backup"]);
  assert.equal(updateBenchForAssignment(slots, bench, 99, "sub"), bench);
  assert.equal(updateBenchForAssignment(slots, bench, 0, undefined), bench);
});
