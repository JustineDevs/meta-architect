# Changelog

## v0.15.5

- Maintenance and security-alignment patch for the published `v0.15.5` line.
- Upgrades the MCP package from `mcp-use` `2.7.0` to `2.13.1` and
  `@mcp-use/client` from `2.3.3` to `2.5.0`.
- Updates Zod to `4.6.7` and pins the MCP dependency override for Hono to
  `^4.13.16`.
- Aligns the npm package, MCP server, Claude marketplace, plugin manifests,
  support bundle, docs, demo, and release checks to `0.15.5`.
- Updates release-policy and package-install regression fixtures to validate
  the `0.15.5` artifact instead of the previous release line.
- No new workflow lane or vendor capability is introduced by this patch.

## v0.15.4

- Expands Maestro's vendor orchestration contract so supported hosts can expose
  goal and ultragoal dispatch without taking ownership of release authority.
- Documents the vendor goal/spawn boundary and adds regression coverage for
  safe, dry-run-first orchestration behavior.
- Refreshes every public docs route with accurate setup, credential fallback,
  skills-source guidance, host-surface navigation, evidence diagrams, and SEO
  metadata including canonical URLs, Open Graph data, robots, and sitemap.
- Adds a complete skill-installation guide that explains why third-party skill
  indexes can lag behind the npm package and repository plugin.
- Aligns package, plugin, MCP, docs, and release metadata to `v0.15.4`.

## v0.15.3

- Makes TypeSafe optional for core workflows: Maestro uses bounded local
  routing when no credential is configured, while preserving explicit Jev
  evidence and fail-closed behavior for live provider errors.
- Carries the architecture-style review and domain-specific evidence dossiers into the
  `$sage`, `$flow`, `$vet`, `$vibe`, and `$build` lanes with pinned source provenance.
- Adds a bounded, machine-readable architecture and system-design glossary plus a
  technology capability matrix so lane decisions can distinguish verified,
  unsupported, blocked, and unknown claims.
- Hardens the read-only MCP server contract with structured tool output schemas,
  explicit safety annotations, host/origin restrictions, and a version-aligned server surface.
- Synchronizes the hosted MCP skill mirror and standard nested skill bundle with the
  canonical lane skills, and adds a post-deploy MCP version-drift verifier.
- Fixes package-size inspection across npm dry-run JSON shapes and prevents symlinked
  support-bundle assets from creating false ownership conflicts during installation.
- Makes Linux RPM artifacts deterministic across build distributions and validates the
  Debian, Pacman, and RPM release asset set for this version.
- Aligns the npm package, docs site, plugin manifests, MCP server, skills bundle, and
  release automation to `v0.15.3`.

## v0.15.2

- Hardened runtime import, slug, and context parsing against polynomial regular-expression denial-of-service paths flagged by CodeQL.
- Replaced installer host substring validation with exact parsed URL-host validation.
- Updated GitHub CodeQL Action from v3 to v4 through Dependabot PR #129.
- Fixed manually dispatched release validation to verify the selected tag instead of the workflow ref.
- Aligned repository, docs index, plugin, MCP, demo, and publishing navigation around table-based resource grids.
- Split plugin and MCP documentation by domain so each README describes only its own distribution surface.
- Adds a default `$arch` architecture-style review using the Software Architecture Guild reference, with GitMCP source mapping, pinned attribution, tradeoff recording, and citations.
- Adds domain-specific evidence dossiers for `$sage`, `$flow`, `$vet`, `$vibe`, and `$build`, backed by pinned upstream sources for technology evidence, reliability, security verification, accessibility, and supply-chain readiness.

## v0.15.1

- Isolates live regression runs from the operator's global Codex plugin inventory.
- Refreshes package, plugin, documentation, and release evidence surfaces for `v0.15.1`.

## v0.15.0

- Adds a real live regression workflow that validates setup, doctor, Jev-backed `$maestro`, autonomous task intake, bounded source mutation, verification, receipts, and temporary-workspace cleanup.
- Fixes the default autonomous runner so declared workspace commands execute only after Maestro reaches `$build` and completion includes the workspace receipt.
- Publishes redacted release evidence at `docs/qa/live-regression-0.15.0.json` and gates tagged releases on the live workflow before package and GitHub publication.
- Aligns package, plugin, support-bundle, release metadata, and documentation surfaces to `v0.15.0`.

## v0.14.1

- Adds native Cursor project rules at `.cursor/rules/agents.mdc` and validates them during `ma doctor`.
- Installs the complete MA lane skill set into Cursor's `.agents/skills` and Claude Code's `.claude/skills` project surfaces during prelaunch.
- Adds native `CLAUDE.md` generation for Claude Code project setup.
- Hardens runtime subprocess boundaries and preserves hostile arguments without shell execution.

## v0.14.0

- Release line prepared automatically for v0.14.0.
- Adds durable autonomous task intake for single, bulk, file, YAML, JSON, and stdin tasks with priorities, dependencies, cancellation, bounded retries, checkpoints, receipts, and batch summaries.
- Adds pre-launch host discovery and target selection through `MA_AGENT`, preserving the canonical workflow while installing or reusing the selected native host surface.
- Documents copy-ready AI-agent installation instructions and the complete supported CLI/IDE compatibility scope with linked package manifests and coverage evidence.
- Adds zero-dependency Maestro output rendering and documents the host-aware installation and autonomous task flows.

## v0.1.13

- Adds a release issue-gate matrix so every next-release GitHub issue must carry labels plus implementation, verification, and production evidence before `v0.1.13` can be considered production-passed.
- Promotes Obsidian into a core semantic brain-context system with vault indexing, graph-linked notes, plugin bridge APIs, frontmatter authority, request queues, attachments, protocol handlers, and note-selection context.
- Adds Ralph Execution Core for gated PRD/story execution handoff after MA review lanes.
- Adds Active Autonomy, Context Economy, Prompt Strategy, Learning Loop, Environment Awareness, and Universal Plugin Broker cores as default runtime contracts across applicable MA agents and roles.
- Adds realistic package/demo/coverage proof surfaces, clone-data proof artifacts, `.npmignore`, Linux package artifacts, and full release smoke coverage.
- Expands the verified test suite to 36 files and keeps `npm run release:check` as the production readiness gate.

## v0.1.12

- Makes `$maestro` the singular shipped Meta-Architect umbrella surface and removes the separate shipped `$meta-architect` skill surface.
- Adds the publishable non-gating helper skill family: `$align`, `$diagnose`, `$tdd`, and `$cleanup`.
- Adds native playbooks and packaged reference packs through `mcp/native-playbooks.json`, `mcp/local/playbooks.js`, and `docs/reference/`.
- Introduces the bounded autonomous manager/runtime-control-plane direction for `$maestro` while preserving the fixed gated sequence and release-state ownership boundaries.
- Extends Linux package artifact and release-asset validation for Debian, Arch, and RPM release lanes.

## v0.1.11

- Release line prepared automatically for v0.1.11.

## v0.1.10

- Release line prepared automatically for v0.1.10.

## v0.1.9

- Release line prepared automatically for v0.1.9.

## v0.1.8

- Release line prepared automatically for v0.1.8.

## v0.1.7

- Release line prepared automatically for v0.1.7.

## v0.1.6

- Release line prepared automatically for v0.1.6.

## v0.1.5

- Release line prepared automatically for v0.1.5.

## v0.1.4

- Release line prepared automatically for v0.1.4.

## v0.1.3

- Adds the standardized installed support bundle under `CODEX_HOME/meta-architect-sdk` so relevant packaged files are available without path guessing.
- Makes the helper launch self-healing by reinstalling missing Meta-Architect skills before starting Codex.
- Aligns installed skill display names to the real trigger names such as `$arch`, `$vibe`, and `$build`.

## v0.1.1

- Carries the skills-first product sanitization, the `@jstn-sdk/ma` package identity, and the repository state beyond the already-published `0.1.0` package.
- Keeps the in-session skill workflow as the primary product surface and the `ma` helper path as secondary support only.
- Aligns package metadata, plugin metadata, release docs, prompts, tests, and workflow wording to the `v0.1.1` release line.

## v0.1.0

- Released Meta-Architect as a Codex-native skills system with `ma --madmax --high` as a secondary guided start posture.
- Standardized the runtime namespace on `.ma`.
- Aligned package metadata, install guidance, release docs, and workflows to the `@jstn-sdk/ma` package and `v0.1.0` release line.
- Added install/package/workflow smoke validation for the helper and usage-workflow paths.
- Added explicit plugin marketplace metadata, plugin mirror verification, and first-launch skill installation to the published package.
- Refreshed `DEMO.md`, `COVERAGE.md`, release docs, and packaging surfaces to match the real shipped package.
