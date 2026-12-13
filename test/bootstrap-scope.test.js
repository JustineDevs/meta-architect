import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";

test("bootstrap defaults to global skills and exposes explicit project scope", () => {
  const result = spawnSync(
    process.execPath,
    [path.join(process.cwd(), "bin/ma.js"), "bootstrap", "--dry-run", "--json"],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      env: { ...process.env, MA_AGENT: "codex" },
    },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).installScope, "global");
});

test("bootstrap accepts explicit project scope without silently changing the default", () => {
  const result = spawnSync(
    process.execPath,
    [
      path.join(process.cwd(), "bin/ma.js"),
      "bootstrap",
      "--scope",
      "project",
      "--dry-run",
      "--json",
    ],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      env: { ...process.env, MA_AGENT: "codex" },
    },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).installScope, "project");
});
