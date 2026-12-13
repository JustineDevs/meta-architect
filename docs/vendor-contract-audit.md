# Vendor contract audit

Status: research baseline, 2026-12-11. This document is evidence, not a
support promise. A host is only `end-to-end` after an isolated real-case run
produces a receipt proving skill discovery, MCP/tool loading, goal execution,
lane selection, verification, and the required stop behavior.

## Contract dimensions

Every vendor audit must answer these questions from the vendor's own
documentation before code is added to MA:

| Dimension | Required evidence |
| --- | --- |
| Installation | Official install/update command or supported IDE/cloud setup |
| Project surface | Exact project-local and global skill/configuration roots |
| Skill format | Filename, frontmatter, discovery, reload/update behavior |
| MCP | Official config shape, transport, auth, approval, and reload behavior |
| Execution | Headless/non-interactive command and output format, if supported |
| Agents | Native worker, subagent, mode, or delegation contract; otherwise `none` |
| Permissions | Approval, read-only, workspace, network, and destructive-action rules |
| Evidence | Stable output/receipt path that can prove what actually ran |
| Real-case status | `unverified`, `distribution-only`, `host-probed`, `partial`, or `end-to-end` |

The portable Agent Skills format is an input candidate, not a substitute for
the host contract. MA must not claim native compatibility because a folder can
be copied into a guessed directory.

## Official evidence gathered

| Provider | Skills / project surface | MCP / execution evidence | Current MA boundary |
| --- | --- | --- | --- |
| Codex | [Skills](https://developers.openai.com/codex/skills); project and user skill discovery | [Docs MCP](https://developers.openai.com/learn/docs-mcp); CLI/app-server are separate execution surfaces | One isolated CLI/package path is proven by [the Codex acceptance receipt](./qa/case-studies/codex-host-real-world.json); other Codex surfaces remain separately scoped |
| Claude Code | [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works); `.claude/skills` and project instructions | [MCP](https://code.claude.com/docs/en/mcp); `claude -p` is a print/headless surface; subagents are host-owned | Adapter may invoke a bounded prompt; it cannot own Claude’s permissions or subagent lifecycle |
| Gemini CLI | [Agent Skills](https://geminicli.com/docs/cli/using-agent-skills/); `.gemini/skills` and compatible `.agents/skills` discovery | [Subagents](https://geminicli.com/docs/core/subagents/) and headless CLI are documented | `@agent` and worker behavior must be verified by a real receipt, not only a version probe |
| OpenCode | [Skills](https://opencode.ai/docs/skills); project/user discovery | [Agents](https://opencode.ai/docs/agents) and [MCP servers](https://opencode.ai/docs/mcp-servers) are native contracts | Named-agent dispatch is possible; child-session and permission evidence remain host-owned |
| Kilo | [Skills](https://kilo.ai/docs/customize/skills); `.kilo/skills`, global skills, and compatibility roots | [MCP in Kilo Code](https://kilo.ai/docs/automate/mcp/using-in-kilo-code); approval and reload are native | Do not call Kilo end-to-end until install, reload, MCP, and a benign goal are exercised together |
| Continue | [CLI quickstart](https://docs.continue.dev/cli/quickstart); CLI and IDE surfaces differ | Headless `cn -p` and MCP configuration are documented | CLI invocation is not proof that IDE agents or tool permissions match |
| GitHub Copilot | [Copilot CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills); `.github`, `.agents`, and `.claude` discovery varies by surface | Custom agents and CLI programmatic mode are documented by GitHub | CLI, IDE, and cloud agent are separate contracts; test each claimed surface separately |
| Cline | [Agent Skills](https://github.com/cline/cline/blob/main/docs/customization/skills.mdx); `.cline/skills` and frontmatter | MCP and approvals are extension-owned | Packaging can be checked; native execution remains unverified here |
| Roo Code | [Modes](https://roocodeinc.github.io/Roo-Code/basic-usage/using-modes/) and project mode files | [MCP](https://github.com/RooCodeInc/Roo-Code/blob/main/apps/docs/docs/features/mcp/using-mcp-in-roo.mdx); `.roo/mcp.json` | A skill export does not prove mode selection, tool approval, or orchestrator behavior |
| Aider | [Modes](https://aider.chat/docs/usage/modes.html): code, ask, architect | Single-shot CLI is documented; it is not a native Agent Skills/subagent contract | Treat as a bounded adapter, not as a full Maestro lane host |
| Goose | [Goose](https://block.github.io/goose/): recipes, extensions, MCP, and subagents | CLI, desktop, and API are distinct surfaces | Must test the selected surface; recipe/extension packaging alone is insufficient |
| Warp | [Capabilities](https://docs.warp.dev/agents/capabilities/) and [MCP](https://docs.warp.dev/agents/capabilities/mcp/); `.warp/.mcp.json` | Local/cloud agents and approval gates are native | Workspace configuration and approval receipt are required before any claim |
| OpenClaw | [Skills](https://docs.openclaw.ai/skills); workspace `skills/` and global `~/.openclaw/skills` | Skill filters, trust envelopes, install/update/verify behavior are documented | Trust and filtering must be part of the acceptance receipt |
| Junie | [Agent Skills](https://junie.jetbrains.com/docs/agent-skills.html); project skills and configurable locations | IDE, CLI, and Air surfaces differ | Do not collapse IDE and CLI support into one result |
| Qwen Code | [Skills](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/) and [sub-agents](https://qwenlm.github.io/qwen-code-docs/en/users/features/sub-agents/) | MCP plus `.agents/skills`/user skills are documented | Native subagent and MCP proof still needs a real case |
| Mistral Vibe | [Skills](https://docs.mistral.ai/vibe/code/cli/skills), [agents](https://docs.mistral.ai/vibe/code/cli/agents), and plugins | Plugins can bundle skills, MCP, hooks, and subagents | Plugin installation and execution must be tested as one contract |
| Qoder | [Skills](https://docs.qoder.com/qoder/skills), [subagents](https://docs.qoder.com/qoder/extensions/subagent), and MCP | Upload formats, custom agents, and `.qoder-plugin` are documented | ZIP acceptance and cloud/IDE execution are separate evidence items |
| CodeBuddy | [Plugin reference](https://www.codebuddy.ai/docs/cli/plugins-reference) | Plugins may package skills, agents, hooks, MCP, and LSP | Hook and permission behavior must be proven on the actual CodeBuddy surface |
| Pi | [MCP](https://github.com/agentdevhub/Pi/blob/main/packages/coding-agent/docs/mcp.md) | `pi mcp add` and extension APIs are documented | Extensions are not equivalent to native subagents; test the exact extension path |
| Kimi Code | [MCP](https://www.kimi.com/code/docs/en/kimi-code-cli/customization/mcp.html) | `mcp.json`, stdio/HTTP, and `/mcp-config` are documented | Official skill contract still needs a primary source before claiming skills support |

## Explicitly unresolved

The following registered targets are not promoted by this audit merely because
MA can emit a portable directory: Cursor, Amp, Windsurf, Antigravity,
DeepAgents, Dexto, Firebender, Replit, Augment, Aider Desk, Devin, OpenHands,
Cortex, Crush, ForgeCode, Bob, CodeMaker, CodeStudio, Command Code, CodeArts
Agent, Droid, Hermes Agent, iFlow CLI, Kode, MCPJam, Mux, Neovate, Pochi,
Adal, RovoDev, Tabnine CLI, Trae, Trae CN, and Zencoder. Each needs a primary
vendor source for the dimensions above, followed by an isolated real-case run.

“Unresolved” means “MA has not earned a claim yet.” It does not mean the
vendor is broken. Until the evidence exists, the correct behavior is
distribution-only or unsupported, never a guessed adapter.

## Required acceptance case

For each vendor surface that MA claims to support, run the same harmless case
in a fresh temporary project:

1. Install or enable MA using the vendor's documented setup.
2. Ask Maestro to inspect the project and choose the next safe lane.
3. Confirm the host loaded the intended skill and, where configured, the MA MCP.
4. Confirm the selected lane is recorded with evidence and no unrelated files are changed.
5. Force a missing-evidence condition and confirm Maestro stops or reports a blocker.
6. Store the vendor command, version, configuration surface, model, tool events,
   lane decision, verification result, and stop reason in a receipt.

Only that receipt can promote a row from `host-probed` or `distribution-only`
to `end-to-end`.
