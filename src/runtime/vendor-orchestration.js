import fs from "node:fs";
import path from "node:path";
import { detectInstalled, getAgent, resolveAgentCommand } from "../agents.js";
import { safeSpawnSync } from "../process-utils.js";

const aliases = Object.freeze({
  claude: "claude-code",
  gemini: "gemini-cli",
});

const capabilities = Object.freeze({
  codex: Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "isolated-cli-session",
    note: "Uses codex exec with a bounded prompt; app-server/SDK is required for persistent child threads.",
  }),
  "claude-code": Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "prompted-subagent",
    note: "Uses Claude Code print mode; native background subagent lifecycle remains owned by Claude Code.",
  }),
  opencode: Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "named-agent-session",
    note: "Uses opencode run and an optional named agent; child-session spawning remains owned by OpenCode.",
  }),
  "gemini-cli": Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "prompted-subagent",
    note: "Uses Gemini headless mode; @agent selection is interpreted by Gemini CLI.",
  }),
  "kiro-cli": Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "headless-agent-session",
    note: "Uses Kiro CLI headless chat; selected Kiro agent and permission policy remain host-owned.",
  }),
  cursor: Object.freeze({
    goal: true,
    worker: false,
    ultragoal: true,
    dispatch: "headless-agent-session",
    command: "agent",
    note: "Uses Cursor Agent CLI print mode; native worker spawning is not exposed by the verified CLI contract.",
  }),
  "github-copilot": Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "headless-agent-session",
    note: "Uses GitHub Copilot CLI programmatic mode; custom agents and autopilot remain Copilot-owned.",
  }),
  continue: Object.freeze({
    goal: true,
    worker: true,
    ultragoal: true,
    dispatch: "headless-agent-session",
    command: "cn",
    note: "Uses Continue CLI headless mode; tool permissions remain Continue-owned.",
  }),
  aider: Object.freeze({
    goal: true,
    worker: false,
    ultragoal: false,
    dispatch: "single-shot-session",
    note: "Uses Aider single-message mode; Aider has no verified native worker-spawn contract here.",
  }),
});

function canonicalAgentId(agentType = process.env.MA_AGENT || "codex") {
  const value = String(agentType).trim().toLowerCase();
  return aliases[value] ?? value;
}

function requireGoal(goal) {
  const value = String(goal ?? "").trim();
  if (!value) throw new Error("A vendor goal is required");
  return value;
}

function requireMode(mode) {
  const value = mode ?? "goal";
  if (value !== "goal" && value !== "ultragoal") {
    throw new Error('Vendor mode must be "goal" or "ultragoal"');
  }
  return value;
}

function buildPrompt({ goal, mode, worker }) {
  const workflow = mode === "ultragoal" ? "$ultragoal" : "$maestro";
  const workerLine = worker
    ? `Work as the bounded ${worker} worker. Do not broaden the task beyond this assignment.`
    : "Choose the smallest safe worker or lane for this goal.";
  return [
    `Run ${workflow} for the following goal:`,
    goal,
    "",
    workerLine,
    "Return a structured result with the selected worker, actions taken, verification evidence, blockers, and the exact next trigger.",
  ].join("\n");
}

export function listVendorCapabilities() {
  return Object.entries(capabilities).map(([agent, value]) => {
    const command = value.command ?? resolveAgentCommand(agent);
    const installation = value.command ? probeCommand(command) : detectInstalled(agent);
    return {
      agent,
      ...value,
      executable: installation.command,
      installed: installation.installed,
      version: installation.version,
    };
  });
}

export function getVendorCapability(agentType = "codex") {
  const agent = canonicalAgentId(agentType);
  const definition = getAgent(agent);
  const capability = capabilities[agent];
  return {
    agent,
    displayName: capability ? definition.displayName : agent,
    executable: capability?.command ?? resolveAgentCommand(agent),
    supported: Boolean(capability),
    ...(capability ?? {
      goal: false,
      worker: false,
      ultragoal: false,
      dispatch: "unsupported",
      note: "This vendor has no verified noninteractive orchestration adapter yet.",
    }),
  };
}

export function buildVendorInvocation({ agentType = "codex", goal, mode = "goal", worker } = {}) {
  const agent = canonicalAgentId(agentType);
  const capability = getVendorCapability(agent);
  const normalizedGoal = requireGoal(goal);
  const normalizedMode = requireMode(mode);
  if (!capability.supported || !capability.goal) {
    return {
      agent,
      supported: false,
      reason: capability.note,
      command: capability.executable,
      args: [],
    };
  }
  if (worker && !capability.worker) {
    return {
      agent,
      supported: false,
      reason: `${agent} has no verified native worker dispatch contract`,
      command: capability.executable,
      args: [],
    };
  }
  if (normalizedMode === "ultragoal" && !capability.ultragoal) {
    return {
      agent,
      supported: false,
      reason: `${agent} has no verified ultragoal continuation contract`,
      command: capability.executable,
      args: [],
    };
  }

  const prompt = buildPrompt({ goal: normalizedGoal, mode: normalizedMode, worker });
  let args;
  if (agent === "codex") args = ["exec", "--json", prompt];
  else if (agent === "claude-code") args = ["-p", prompt];
  else if (agent === "opencode") {
    args = ["run"];
    if (worker) args.push("--agent", worker);
    args.push(prompt);
  } else if (agent === "gemini-cli") {
    const geminiPrompt = worker ? `@${worker} ${prompt}` : prompt;
    args = ["-p", geminiPrompt, "--output-format", "json"];
  } else if (agent === "kiro-cli") {
    args = ["chat", "--no-interactive", prompt];
  } else if (agent === "cursor") {
    args = ["-p", prompt];
  } else if (agent === "github-copilot") {
    args = ["-p", prompt, "--no-ask-user", "-s"];
    if (mode === "ultragoal") args.push("--autopilot");
    if (worker) args.push("--agent", worker);
  } else if (agent === "continue") {
    args = ["-p", prompt, "--format", "json"];
    if (worker) args.push("--agent", worker);
  } else if (agent === "aider") {
    args = ["--message", prompt];
  } else {
    args = [];
  }

  return {
    agent,
    mode: normalizedMode,
    worker: worker ?? null,
    dispatch: capability.dispatch,
    supported: true,
    command: capability.executable,
    args,
    prompt,
  };
}

function probeCommand(command) {
  if (!command) {
    return { installed: false, command: null, version: "" };
  }
  const result = safeSpawnSync(command, ["--version"], {
    encoding: "utf8",
    shell: false,
    timeout: 5_000,
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  return {
    installed: result.status === 0,
    command,
    version: output.split("\n")[0] ?? "",
  };
}

function readCanonicalVendorState(cwd) {
  const read = (name) => {
    try {
      return fs.readFileSync(path.join(cwd, ".ma", name), "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") return null;
      throw error;
    }
  };
  return { release: read("release.json"), decisions: read("decisions.json") };
}

function writeVendorExecutionReceipt(cwd, invocation, result, before, after) {
  const canonicalStateChanged =
    before.release !== after.release || before.decisions !== after.decisions;
  const receiptPath = path.join(
    cwd,
    ".ma",
    "evidence",
    "vendor-execution",
    `${Date.now()}-${invocation.agent}.json`,
  );
  fs.mkdirSync(path.dirname(receiptPath), { recursive: true });
  fs.writeFileSync(
    receiptPath,
    `${JSON.stringify(
      {
        schemaVersion: "1.0.0",
        record_type: "vendor_execution_receipt",
        agent: invocation.agent,
        mode: invocation.mode,
        dispatch: invocation.dispatch,
        command: invocation.command,
        exitCode: result.status,
        canonicalStateChanged,
        before: {
          releasePresent: before.release !== null,
          decisionsPresent: before.decisions !== null,
        },
        after: {
          releasePresent: after.release !== null,
          decisionsPresent: after.decisions !== null,
        },
        recordedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
    { mode: 0o600 },
  );
  return { canonicalStateChanged, receiptPath };
}

export function runVendorInvocation(
  invocation,
  { cwd = process.cwd(), env = process.env, requireCanonicalProgress = false } = {},
) {
  if (!invocation?.supported) {
    throw new Error(
      `Vendor orchestration is unsupported: ${invocation?.reason ?? "unknown vendor"}`,
    );
  }
  if (!invocation.command) {
    throw new Error(`Vendor executable is not configured for ${invocation.agent}`);
  }
  const before = requireCanonicalProgress ? readCanonicalVendorState(cwd) : null;
  if (requireCanonicalProgress && (!before.release || !before.decisions)) {
    throw new Error(
      "Meta-Architect runtime state is missing; run `ma setup` before vendor dispatch",
    );
  }
  const result = safeSpawnSync(invocation.command, invocation.args, {
    cwd,
    env,
    stdio: "inherit",
    shell: false,
  });
  if (result.error) throw result.error;
  if (!requireCanonicalProgress) return typeof result.status === "number" ? result.status : 1;

  const after = readCanonicalVendorState(cwd);
  const receipt = writeVendorExecutionReceipt(cwd, invocation, result, before, after);
  if (result.status !== 0) return typeof result.status === "number" ? result.status : 1;
  if (!receipt.canonicalStateChanged) {
    console.error(
      `Vendor exited successfully without advancing canonical MA state; receipt: ${receipt.receiptPath}`,
    );
    return 1;
  }
  return 0;
}
