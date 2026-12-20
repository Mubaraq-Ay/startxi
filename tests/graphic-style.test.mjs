import assert from "node:assert/strict";
import { test } from "node:test";
import { readableInk, templates } from "../lib/graphic-style.ts";

test("graphic text chooses readable ink across light and dark team colours", () => {
  assert.equal(readableInk("#ffffff"), "#000000");
  assert.equal(readableInk("#101711"), "#ffffff");
  assert.equal(readableInk("#d9fa74"), "#000000");
  assert.equal(readableInk("#0033aa"), "#ffffff");
  assert.equal(new Set(templates.map(({ id }) => id)).size, 5);
});
