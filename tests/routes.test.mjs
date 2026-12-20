import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";

test("production app serves the four milestone routes", { timeout: 20_000 }, async (context) => {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "0"]);
  const closed = once(server, "close");
  context.after(async () => {
    server.kill();
    await closed;
  });

  let output = "";
  server.stdout.on("data", (chunk) => { output += chunk; });
  server.stderr.on("data", (chunk) => { output += chunk; });

  let origin;
  for (let attempt = 0; attempt < 100; attempt++) {
    origin = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    if (origin || server.exitCode !== null) break;
    await setTimeout(100);
  }
  assert.ok(origin, output);

  for (const [route, title, hasPitch] of [
    ["/", "STARTXI", true],
    ["/teams", "Teams | STARTXI", false],
    ["/studio", "Lineup Studio | STARTXI", true],
    ["/templates", "Templates | STARTXI", false],
  ]) {
    const response = await fetch(origin + route, { signal: AbortSignal.timeout(3000) });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), route);
    assert.equal(html.includes('viewBox="0 0 400 500"'), hasPitch, route);
  }

  const missing = await fetch(origin + "/missing", { signal: AbortSignal.timeout(3000) });
  assert.equal(missing.status, 404);
});
