# ADR 0018: Transactional zero-config vendor bootstrap

## Status

Proposed

## Context

Meta-Architect can already install skills and initialize `.ma/`, but vendor
contracts differ. A portable `SKILL.md` is not proof that a vendor discovers,
loads, authorizes, or executes the workflow. MCP registration also varies: the
hosted MA server needs a client registration path, while local MCP bundles use a
different distribution format.

Users need a one-shot path without turning MA into a collection of guessed
global-config writers.

## Decision

Implement `ma bootstrap` as a transactional, global-skill-first orchestrator with
provider adapters backed by an official contract dossier.

The bootstrap pipeline is:

```text
detect -> resolve host -> plan -> install skills -> initialize .ma
       -> register hosted MCP if officially supported -> probe -> receipt
```

Each adapter must declare:

- official installation and configuration source;
- project and global skill roots;
- MCP transport, registration shape, and auth/approval behavior;
- safe non-interactive probe;
- rollback strategy;
- evidence required for `end-to-end` promotion.

The generic path installs the Agent Skills payload globally for the selected
user host and creates project-local `.ma` state. A project-local skill copy is
only created when `--scope project` is explicit.
Only a provider-specific adapter may write MCP or vendor configuration. If no
adapter exists, bootstrap reports `manual-step-required` and finishes the
portable portion without claiming complete integration.

## Why not use one universal installer for everything?

The [Agent Skills specification](https://agentskills.io/specification) standardizes
the skill directory and `SKILL.md`, but intentionally does not standardize host
permissions, MCP registration, or execution. The [MCP Registry](https://github.com/modelcontextprotocol/registry)
is metadata discovery, not a client configuration API. [MCPB](https://github.com/modelcontextprotocol/mcpb)
solves local server packaging, not hosted HTTPS registration. Vercel's
[`skills` CLI](https://github.com/vercel-labs/skills) is useful for portable skill
installation, but MA still needs its own receipt and safety boundary.

## Safety and rollback

- Default skill scope is the user's global host directory, preventing duplicate
  skill trees in every project.
- Project-local skill writes require an explicit `--scope project`.
- Project-local `.ma` state, evidence, receipts, and context remain local to the
  repository regardless of skill scope.
- Existing files are never overwritten without a managed receipt or explicit
  conflict resolution.
- Credentials are detected by source category only and never copied into `.ma/`.
- Every write is recorded before completion; rollback removes only artifacts
  created by the current managed transaction.
- Registration is skipped when the official contract is unresolved.

## Consequences

Positive:

- Common users get one command and a concrete ready/not-ready result.
- Vendor support becomes evidence-backed and auditable.
- Failed installation is recoverable and does not damage user configuration.
- The hosted MCP and portable skills remain separate, truthful capabilities.

Costs:

- Each vendor needs a maintained adapter and acceptance receipt.
- Some vendors will remain manual-step-required until they expose an official
  registration surface.
- A full end-to-end matrix takes longer than copying files, by design.
