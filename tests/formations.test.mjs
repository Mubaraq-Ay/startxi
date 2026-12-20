import assert from "node:assert/strict";
import { test } from "node:test";
import { assignPlayer, formations, makeSlots, moveSlot } from "../lib/formations.ts";

test("each preset has eleven distinct positions and a fixed goalkeeper", () => {
  for (const formation of Object.keys(formations)) {
    const slots = makeSlots(formation);
    assert.equal(slots.length, 11);
    assert.equal(new Set(slots.map(({ x, y }) => `${x},${y}`)).size, 11);
    assert.deepEqual([slots[0].x, slots[0].y], [50, 87]);
  }
});

test("formation changes reset custom positions and preserve the starting XI", () => {
  const moved = moveSlot(assignPlayer(makeSlots("4-3-3"), 2, "player"), 2, { x: 150, y: -6 });
  assert.deepEqual([moved[2].x, moved[2].y], [90, 10]);
  const changed = makeSlots("3-5-2", moved);
  assert.equal(changed[2].playerId, "player");
  assert.notDeepEqual([changed[2].x, changed[2].y], [90, 10]);
});

test("reassigning a player swaps occupied slots without creating duplicates", () => {
  const slots = assignPlayer(assignPlayer(makeSlots("4-3-3"), 2, "a"), 3, "b");
  const swapped = assignPlayer(slots, 3, "a");
  assert.equal(swapped[2].playerId, "b");
  assert.equal(swapped[3].playerId, "a");
  const cleared = assignPlayer(swapped, 3);
  assert.equal(cleared[3].playerId, undefined);
});
