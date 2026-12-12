# Vendor-native Maestro orchestration

Maestro is the control plane; the selected vendor remains the execution
harness. `ma` does not pretend that every host has the same subagent API.
Instead, it exposes one goal contract and records the vendor dispatch mode.

## Run a goal

Use the selected host from `MA_AGENT`, or choose one explicitly:

```bash
ma goal "Review the authentication boundary"
ma goal "Map deployment risks" --vendor gemini-cli --mode ultragoal
ma agent spawn "Inspect the authorization flow" --vendor opencode --worker reviewer
ma goal "Design the next safe change" --vendor claude-code --dry-run
ma run '$maestro' --autonomous --max-steps 8
```

Inspect the declared adapters and their local availability before dispatching:

```bash
ma agent capabilities --json
```

`goal` invokes the vendor's noninteractive execution surface. `ultragoal`
changes the workflow instruction sent to the host; it does not claim that the
host has a universal command named `ultragoal`. `spawn` creates a bounded
vendor worker session or named-agent dispatch where the host supports it.

## Capability boundary

| Host | Maestro invocation | Dispatch contract |
| --- | --- | --- |
| Codex | `codex exec --json` | bounded CLI session; persistent child threads require Codex app-server or SDK |
| Claude Code | `claude -p` | prompt-driven subagent handoff; Claude owns background lifecycle |
| OpenCode | `opencode run --agent <id>` | named agent session; OpenCode owns child-session spawning |
| Gemini CLI | `gemini -p ... --output-format json` | headless session with optional native `@agent` selection |
| Kiro CLI | `kiro-cli chat --no-interactive` | headless session; Kiro agent and permission policy remain native |
| Cursor Agent | `agent -p` | headless session; the verified CLI contract has no worker-spawn flag |
| GitHub Copilot CLI | `copilot -p --no-ask-user` | programmatic session; custom agents and autopilot remain native |
| Continue CLI | `cn -p --format json` | headless session; Continue tool permissions remain native |
| Aider | `aider --message` | single-shot session; no native worker-spawn contract |

Hosts without a declared adapter return `unsupported`; Maestro never silently
falls back to a different vendor. Execution also remains fail-closed when the
selected executable is unavailable.

## Safety contract

- The default dispatch is noninteractive and bounded.
- Codex is not given `--full-auto` by this adapter.
- A worker receives one goal and an explicit scope, not the whole manager state.
- The host owns its native permissions, subagent limits, and approval prompts.
- Maestro owns task identity, lane selection, evidence, verification, and the
  next trigger.
- A vendor result is not proof of a completed lane until Maestro records fresh
  verification evidence.
- A successful adapter launch is not end-to-end compatibility proof by itself;
  the host must complete the benign acceptance scenario and produce a receipt.
- `ma run '$maestro' --autonomous` repeats the same decision/execute/verify
  loop up to eight steps by default. It stops on completion, unchanged state,
  a blocker, a review gate, or the explicit step limit; it does not ask a
  person to select the next eligible lane.
- Model selection is intentionally delegated to the vendor. Maestro does not
  hard-code a frontier-model allowlist, so older and newer models remain
  usable when the selected host exposes them. Pin a model in the vendor's
  native configuration when reproducibility is required.

These boundaries follow the vendors' documented execution surfaces: [Codex
CLI and app-server](https://developers.openai.com/blog/codex-as-a-platform),
[Claude Code subagents and CLI](https://code.claude.com/docs/en/sub-agents),
[OpenCode agents](https://opencode.ai/docs/agents), and [Gemini CLI headless
and subagents](https://geminicli.com/docs/cli/headless/). The full current
support classification is in the [vendor support matrix](./vendor-support-matrix.md).
