# Vendor support and verification matrix

This is the current fidelity dossier for Meta-Architect host integrations. It
separates what the repository can package from what has actually been exercised
through a vendor runtime. A generated skill folder is not proof that the host
can discover, invoke, or complete a Maestro goal.

## The support levels

| Level | Meaning | What it does not prove |
| --- | --- | --- |
| `distribution` | Meta-Architect can emit the documented skill/configuration shape for the host. | The host discovered the skill or ran it. |
| `host-probed` | Distribution passed and the installed host answered a bounded `--version` probe. | Authentication, goal execution, worker dispatch, MCP calls, or lane completion. |
| `end-to-end` | A real host session completed the same benign Maestro scenario and returned verifiable evidence. | Production reliability beyond the recorded scenario. |
| `blocked` | The configured probe could not run in this environment. | Whether the vendor works on a user’s correctly configured machine. |

The repository’s `host-probed` status means a successful distribution and
version probe, not `end-to-end`. This distinction is emitted in the live report as
`verification_scope` and `end_to_end_execution: false`.

## Current local audit

Run from the repository root:

```bash
ma verify --agents-live --json
```

The verifier currently creates the standard project skill root, checks the
portable `SKILL.md` payload, and runs a bounded host-version probe only when a
safe non-interactive command is already registered and installed. It never
installs a vendor, logs in, submits a goal, or changes the user's global host
configuration. This is intentionally a distribution and host-probe check, not
an end-to-end vendor claim.

The provider contract research below is a separate evidence inventory. A
provider is not considered end-to-end compatible until its official setup,
skill discovery, MCP configuration, permissions, headless invocation, and
receipt/evidence path are documented and exercised in an isolated acceptance
case. Unknown or unresolved contracts remain explicitly unresolved; the
portable skill export is not treated as proof of native orchestration.

Audit observed on 2026-12-12:

| Result | Count | Interpretation |
| --- | ---: | --- |
| Host-probed | 7 | Codex, OpenCode, Cursor Agent, Gemini CLI, Claude Code, Hermes Agent, and Pi answered `--version` after skill distribution. |
| Distribution-only | 44 | The portable artifact was produced, but no safe host command is registered or installed here. |
| Blocked | 4 | Amp, Goose, Continue, and Kiro CLI did not complete the bounded probe here. |
| End-to-end | 0 from this command | The verifier deliberately does not authenticate or run a goal. A separate Codex acceptance receipt is recorded below. |

The seven host probes are evidence about this workstation, not a universal
vendor guarantee. The absence of a local probe is not evidence that a host is
broken; it is evidence that this checkout cannot claim it was tested.

The live verifier intentionally reports zero end-to-end results because it only
performs version probes. A separate isolated acceptance case proved the Codex
execution path: [Codex host real-world case study](./qa/case-studies/codex-host-real-world.json).
That receipt promotes only the tested Codex/package/version scenario; it does
not promote every Codex model, account, or hosted surface.

## Complete registered target inventory

The registry currently contains 55 targets. Every row below is intentional:
the target is either a native host surface, a compatibility export, or the
explicit `universal` fallback. A target being present here means that MA can
package the skill surface for it; it does not mean that MA owns the host’s
agent loop, permissions, model routing, MCP authorization, or subagent API.

| Target | Native/project skill surface | Local audit result | Contract and boundary |
| --- | --- | --- | --- |
| `codex` | `.agents/skills` | `host-probed` plus isolated `end-to-end` receipt | Codex owns approvals, model choice, and app-server threads; the isolated receipt proves one current CLI/package path. |
| `opencode` | `.agents/skills` | `host-probed` | [Skills](https://opencode.ai/docs/skills), [agents](https://opencode.ai/docs/agents), and [MCP](https://opencode.ai/docs/mcp-servers) are host-owned. |
| `cursor` | `.agents/skills` | `host-probed` | Cursor CLI/Agent and MCP remain host-owned. |
| `amp` | `.agents/skills` | `blocked` | No local `amp` executable; no end-to-end claim. |
| `cline` | `.agents/skills` | `distribution-only` | No safe local execution contract registered. |
| `gemini-cli` | `.agents/skills` | `host-probed` | [Agent Skills](https://geminicli.com/docs/cli/skills/), extensions, and subagents remain Gemini-owned. |
| `github-copilot` | `.agents/skills` | `distribution-only` | [Copilot CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) and custom-agent delegation remain GitHub-owned. |
| `antigravity` | `.agents/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `deepagents` | `.agents/skills` | `distribution-only` | OpenAI-compatible export only; no separate host receipt. |
| `dexto` | `.agents/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `firebender` | `.agents/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `kimi-cli` | `.agents/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `warp` | `.agents/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `replit` | `.agents/skills` | `distribution-only` | Cloud surface; deployment and session behavior remain Replit-owned. |
| `universal` | `.agents/skills` | `distribution-only` | Portable Agent Skills fallback; no vendor lifecycle is assumed. |
| `claude-code` | `.claude/skills` | `host-probed` | [Claude skills, MCP, and subagents](https://code.claude.com/docs/en/how-claude-code-works) remain Claude-owned. |
| `windsurf` | `.windsurf/skills` | `distribution-only` | No safe local execution contract registered. |
| `goose` | `.goose/skills` | `blocked` | [Goose](https://block.github.io/goose/) uses recipes/extensions and MCP; local executable absent. |
| `augment` | `.augment/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `aider-desk` | `.aider-desk/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `continue` | `.continue/skills` | `blocked` | [Continue CLI](https://docs.continue.dev/cli/quickstart) and MCP are contract-backed; `cn` absent locally. |
| `roo` | `.roo/skills` | `distribution-only` | No safe local execution contract registered. |
| `kiro-cli` | `.kiro/skills` and `.agents/skills` | `blocked` | [Kiro skills](https://kiro.dev/docs/cli/skills/), agents, and [MCP](https://kiro.dev/docs/cli/mcp/) are contract-backed; `kiro-cli` absent locally. |
| `junie` | `.junie/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `devin` | `.devin/skills` | `distribution-only` | Cloud surface; no local execution contract is claimed. |
| `openhands` | `.openhands/skills` | `distribution-only` | Cloud/CLI surface; no local execution contract is claimed. |
| `cortex` | `.cortex/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `crush` | `.crush/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `forgecode` | `.forge/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `bob` | `.bob/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `codebuddy` | `.codebuddy/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `codemaker` | `.codemaker/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `codestudio` | `.codestudio/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `command-code` | `.commandcode/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `codearts-agent` | `.codeartsdoer/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `droid` | `.factory/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `hermes-agent` | `.hermes/skills` | `host-probed` | Host version is proven; agent lifecycle and tools remain Hermes-owned. |
| `iflow-cli` | `.iflow/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `kilo` | `.kilocode/skills` and `.agents/skills` | `distribution-only` | [Kilo skills](https://kilo.ai/docs/customize/skills) support both `.kilo/skills` and `.agents/skills`; [Kilo MCP](https://kilo.ai/docs/automate/mcp/using-in-kilo-code) and approvals remain Kilo-owned. |
| `kode` | `.kode/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `mcpjam` | `.mcpjam/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `mistral-vibe` | `.vibe/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `mux` | `.mux/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `neovate` | `.neovate/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `openclaw` | `skills` | `distribution-only` | Global/project skill loading is exported; no local end-to-end receipt. |
| `pi` | `.pi/skills` | `host-probed` | Version probe passed; Pi extensions and tool lifecycle remain host-owned. |
| `pochi` | `.pochi/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `adal` | `.adal/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `qoder` | `.qoder/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `qwen-code` | `.qwen/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `rovodev` | `.rovodev/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `tabnine-cli` | `.tabnine/agent/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `trae` | `.trae/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `trae-cn` | `.trae/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |
| `zencoder` | `.zencoder/skills` | `distribution-only` | No separate safe local probe or end-to-end receipt. |

The table is intentionally explicit about the 55-target export. The current
local audit has 7 `host-probed`, 44 `distribution-only`, 4 `blocked`, and 0
`end-to-end` results from this command. The registry is therefore a packaging
compatibility inventory, not a claim that 55 vendors have been tested.

## Hosted MCP surface outside the registry

ChatGPT is tracked separately because it consumes the deployed MCP/plugin
surface rather than a local skill directory. The maintainer has a production
MCP scenario for it, but this local 55-target skill export cannot reproduce a
hosted ChatGPT session. Its status must therefore be recorded from the hosted
receipt, not inferred from a local skill distribution result.

| Hosted surface | Connection contract | Evidence boundary |
| --- | --- | --- |
| ChatGPT | `https://calm-cloud-0d8ea.run.mcp-use.com/mcp` | Hosted MCP/plugin receipt required for each release; local `ma verify --agents-live` does not test the ChatGPT app. |

## End-to-end acceptance scenario

For a provider to receive `end-to-end`, run a harmless repository-local goal
with that provider and retain the result as evidence:

```text
Use Meta-Architect Maestro to inspect this repository. Do not edit files.
Report the selected next lane, the evidence used, the verification result,
and the exact reason you stopped.
```

The receipt must record:

- host name and exact version;
- provider/model selected by the host;
- skill discovery or MCP connection evidence;
- the Maestro decision and selected lane;
- verification output and stop reason;
- whether any file or external system was changed.

Without that receipt, the status remains `host-probed` or `distribution`, even
when the adapter command is syntactically correct.

The `ma agent goal` and `ma agent spawn` entrypoints also enforce this boundary
locally: they write `.ma/evidence/vendor-execution/<timestamp>-<vendor>.json`
and return failure when a successful vendor process does not advance canonical
`.ma/release.json` or `.ma/decisions.json`. A vendor’s prose response alone is
therefore not accepted as lane completion.

## Official contract anchors

The adapter follows the host’s documented surface; it does not normalize away
host-specific permissions or lifecycle behavior:

- [Claude Code: skills, MCP, and subagents](https://code.claude.com/docs/en/how-claude-code-works)
- [OpenCode skills](https://opencode.ai/docs/skills), [agents](https://opencode.ai/docs/agents), and [MCP](https://opencode.ai/docs/mcp-servers)
- [Gemini CLI Agent Skills](https://geminicli.com/docs/cli/skills/), [subagents](https://geminicli.com/docs/core/subagents/), and [extensions](https://geminicli.com/docs/extensions/reference/)
- [Kiro Agent Skills](https://kiro.dev/docs/cli/skills/), [custom agents](https://kiro.dev/docs/cli/chat/guide/), and [MCP](https://kiro.dev/docs/cli/mcp/)
- [GitHub Copilot CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) and [custom-agent orchestration](https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/custom-agents)
- [Continue CLI](https://docs.continue.dev/cli/quickstart) and [MCP in Agent mode](https://docs.continue.dev/ide-extensions/agent/how-to-customize)

## Claim policy

Meta-Architect may say a host is **distribution-compatible** when its artifact
passes the local packaging contract. It may say **host-probed** only when the
current machine passes the bounded probe. It may say **end-to-end compatible**
only after the real scenario receipt exists. “Supports all frontier providers”
is not a valid blanket claim: frontier model availability, authentication,
permissions, subagents, MCP, and CLI flags are controlled by each host and can
change independently of Meta-Architect.
