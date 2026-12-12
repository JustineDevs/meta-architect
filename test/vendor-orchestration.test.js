import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import {
  buildVendorInvocation,
  getVendorCapability,
  listVendorCapabilities,
  runVendorInvocation,
} from "../src/runtime/vendor-orchestration.js";
import { createTestNamespace } from "../src/test-fixtures.js";

test("vendor capability discovery reports only verified adapters", () => {
  const capabilities = listVendorCapabilities();
  assert.deepEqual(
    capabilities.map((item) => item.agent),
    [
      "codex",
      "claude-code",
      "opencode",
      "gemini-cli",
      "kiro-cli",
      "cursor",
      "github-copilot",
      "continue",
      "aider",
    ],
  );
  assert.equal(getVendorCapability("claude").agent, "claude-code");
  assert.equal(getVendorCapability("cursor").supported, true);
});

test("Codex goal invocation is bounded and noninteractive", () => {
  const invocation = buildVendorInvocation({
    agentType: "codex",
    goal: "Review the authentication boundary",
    mode: "goal",
  });
  assert.equal(invocation.supported, true);
  assert.deepEqual(invocation.args.slice(0, 2), ["exec", "--json"]);
  assert.match(invocation.args[2], /\$maestro/);
  assert.doesNotMatch(invocation.args.join(" "), /--full-auto/);
});

test("OpenCode worker dispatch selects the named native agent", () => {
  const invocation = buildVendorInvocation({
    agentType: "opencode",
    goal: "Inspect the authorization flow",
    worker: "reviewer",
  });
  assert.deepEqual(invocation.args.slice(0, 3), ["run", "--agent", "reviewer"]);
  assert.equal(invocation.dispatch, "named-agent-session");
});

test("Gemini ultragoal uses headless JSON output and native @ worker syntax", () => {
  const invocation = buildVendorInvocation({
    agentType: "gemini",
    goal: "Map the deployment risks",
    mode: "ultragoal",
    worker: "codebase_investigator",
  });
  assert.equal(invocation.args[0], "-p");
  assert.match(invocation.args[1], /^@codebase_investigator /);
  assert.deepEqual(invocation.args.slice(-2), ["--output-format", "json"]);
  assert.match(invocation.prompt, /\$ultragoal/);
});

test("Kiro uses its documented noninteractive chat contract", () => {
  const invocation = buildVendorInvocation({
    agentType: "kiro-cli",
    goal: "Review the deployment boundary",
  });
  assert.deepEqual(invocation.args.slice(0, 2), ["chat", "--no-interactive"]);
});

test("Copilot uses noninteractive no-question mode for ultragoal", () => {
  const invocation = buildVendorInvocation({
    agentType: "github-copilot",
    goal: "Run the security review",
    mode: "ultragoal",
  });
  assert.deepEqual(invocation.args.slice(0, 2), ["-p", invocation.prompt]);
  assert.equal(invocation.args.includes("--no-ask-user"), true);
  assert.equal(invocation.args.includes("--autopilot"), true);
});

test("unsupported native worker requests fail closed", () => {
  const invocation = buildVendorInvocation({
    agentType: "cursor",
    goal: "Run the review",
    worker: "reviewer",
  });
  assert.equal(invocation.supported, false);
  assert.match(invocation.reason, /no verified native worker/i);
});

test("unknown vendors fail closed instead of falling back to another host", () => {
  const invocation = buildVendorInvocation({
    agentType: "windsurf",
    goal: "Run the review",
  });
  assert.equal(invocation.supported, false);
  assert.equal(invocation.args.length, 0);
  assert.match(invocation.reason, /no verified noninteractive orchestration adapter/i);
});

test("vendor dispatch fails closed when the host produces no canonical MA progress", async () => {
  const root = createTestNamespace("vendor-dispatch-no-progress");
  await fs.mkdir(path.join(root, ".ma"), { recursive: true });
  await fs.writeFile(path.join(root, ".ma", "release.json"), "{}\n");
  await fs.writeFile(path.join(root, ".ma", "decisions.json"), "{}\n");
  const result = runVendorInvocation(
    {
      agent: "fake",
      mode: "goal",
      dispatch: "test",
      supported: true,
      command: process.execPath,
      args: ["-e", "process.exit(0)"],
    },
    { cwd: root, requireCanonicalProgress: true },
  );
  assert.equal(result, 1);
  const receipts = await fs.readdir(path.join(root, ".ma", "evidence", "vendor-execution"));
  assert.equal(receipts.length, 1);
  const receipt = JSON.parse(
    await fs.readFile(path.join(root, ".ma", "evidence", "vendor-execution", receipts[0]), "utf8"),
  );
  assert.equal(receipt.canonicalStateChanged, false);
});
