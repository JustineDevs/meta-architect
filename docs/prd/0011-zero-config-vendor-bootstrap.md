# PRD: Zero-config vendor bootstrap

**Status:** Partially implemented
**Owner:** Meta-Architect maintainers

## Summary

Give a user one safe command that detects the active coding-agent host, installs
the Meta-Architect skills into the host's documented project surface, prepares
the local MA state, configures the hosted read-only MCP only when the host has
an official non-interactive registration contract, and verifies the result.

The command must be zero-configuration for the common path, not zero-consent:
credentials, vendor login, destructive permissions, and ambiguous global
configuration remain explicit gates.

## User experience

```bash
npx @jstn-sdk/ma@latest bootstrap
```

Expected behavior:

1. Detect installed hosts and project signals.
2. Select the strongest detected host, or fail with an actionable choice when
   more than one host is equally plausible.
3. Install only MA-owned skills into the host's documented global user root by
   default, avoiding duplicate copies across projects.
4. Create or refresh project-local `.ma/` state using the existing transactional
   setup lifecycle.
5. Register `https://calm-cloud-0d8ea.run.mcp-use.com/mcp` only through a verified vendor adapter.
6. Never invent credentials; reuse an existing configured credential source when
   the vendor exposes one, otherwise report the exact manual login step.
7. Run a harmless readiness probe and write a redacted receipt.
8. Print the exact next action, normally `ma run '$maestro'` or the host-native
   equivalent.

Explicit controls:

```bash
ma bootstrap --agent codex
ma bootstrap --agent claude-code
ma bootstrap --scope project
ma bootstrap --scope global
ma bootstrap --dry-run
ma bootstrap --json
ma bootstrap --rollback
```

The default skill scope is global. Project-local skill installation is an
explicit opt-in; project-local `.ma/` runtime state is still created normally.

## Standards and OSS to reuse

| Need | Chosen foundation | Boundary |
| --- | --- | --- |
| Portable skill payload | [Agent Skills specification](https://agentskills.io/specification) | Defines `SKILL.md` and optional resources; it does not define vendor MCP registration or execution |
| Multi-host skill installation | [Vercel `skills` CLI](https://github.com/vercel-labs/skills) | Optional installer backend; MA remains responsible for integrity, receipts, and its own bundled skills |
| MCP discovery metadata | [Official MCP Registry](https://github.com/modelcontextprotocol/registry) | A catalog/API, not a package installer or a guarantee that a client can connect |
| Local MCP packaging | [MCPB manifest and CLI](https://github.com/modelcontextprotocol/mcpb) | Applicable to a local bundled server; not required for MA's hosted HTTPS MCP |
| Hosted MCP transport | Existing `https://calm-cloud-0d8ea.run.mcp-use.com/mcp` | Requires vendor-specific registration or a user action where no official API exists |

## Non-goals

- Silently editing every vendor's global configuration.
- Fabricating login tokens or bypassing vendor approval prompts.
- Claiming all vendors are equivalent because they accept `SKILL.md`.
- Installing a local MCP bundle when the hosted read-only MCP is the intended path.
- Automatically installing third-party vendor CLIs without the user's request.

## Acceptance criteria

- A fresh project with one detected supported host is ready after one command.
- Existing user-owned skill/config files are preserved and conflicts are shown.
- A failed step rolls back only artifacts created by this run.
- The receipt identifies host, scope, skill hashes, MCP registration status,
  credential source category, probe result, and unresolved manual steps.
- A vendor is marked `end-to-end` only after the required real-case receipt,
  not after a file copy or `--version` probe.
- Unsupported or unverified vendors fail closed with an actionable explanation.
- `--dry-run` produces no writes, network credentials, or host registration.
