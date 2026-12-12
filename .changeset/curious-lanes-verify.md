---
"@jstn-sdk/ma": patch
---

Adds the next governed workflow capabilities: project-DNA profiling with a
human-readable architecture record and application-level diagram, evidence-
backed Sage research through external library registries, explicit evidence
contracts for the architecture, flow, security, experience, TDD, and build
lanes, and real case-study verification before a capability can be marked
complete. Maestro also gains bounded vendor goal/ultragoal orchestration,
optional-provider fallback behavior, zero-config host setup guidance, and
structured read-only MCP results. The release surfaces include the synchronized
plugin/MCP skills, release evidence, security metadata, and updated public docs.

## What's Changed

### ✨ Features

#### Project profiling and architecture records

- Added `$profile` project-DNA analysis for a local workspace or a GitHub
  repository URL. It records the observed branch, repository structure, runtime
  boundaries, integration seams, technology inventory, confidence, and explicit
  unknowns instead of presenting guesses as facts.
- Profiles now persist under `.ma/profiles/` as reusable JSON and Markdown
  context records, with a Mermaid application-flow diagram. The diagram models
  users, applications, services, data stores, external systems, and runtime
  relationships; it is not a dependency tree of packages.
- Profile records carry a source fingerprint so a stale profile cannot silently
  be reused after the implementation changes. HLD and LLD artifacts use the
  same project fingerprint and reject missing or mismatched design records.

#### Evidence-backed lane contracts

- `$arch` now requires an evidence-backed architecture decision, observed
  boundaries, trade-offs, and a design fingerprint before implementation work
  can proceed.
- `$sage` now searches the configured library dossiers and external registry
  sources, records candidate evidence, separates verified facts from
  recommendations, and exposes why a technology candidate was selected or
  rejected.
- `$flow` records state-transition and recovery evidence rather than only
  describing a proposed flow.
- `$vet` composes security review inputs, dependency findings, and the
  repository's supported security skills into an explicit verdict.
- `$vibe` and `$tdd` now have evidence contracts for user-facing behavior and
  testable acceptance paths.
- `$build` remains downstream of the lane gates and release evidence instead of
  treating a successful command as proof that the feature is complete.

#### Real-world completion gate

- Added a release-scoped case-study mandate for Meta-Architect code changes.
  A capability is not marked `Proven` from a mock, a document example, or a
  passing unit test alone.
- Case-study receipts record the scenario, user action, expected outcome,
  observed outcome, evidence by capability, environment, limitations, and the
  current implementation fingerprint.
- Release verification fails when no current `Proven` case study matches the
  implementation, or when a previously recorded case study is stale.

#### Maestro orchestration and provider behavior

- Maestro can choose the next eligible lane from persisted state and continue
  the decision-execute-verify loop without requiring the user to manually
  trigger every lane.
- Added bounded vendor goal and ultragoal orchestration with explicit command
  boundaries, host capability checks, and safe-stop behavior for unsupported or
  destructive actions.
- A missing Jev/TypeSafe credential no longer makes the local workflow appear
  successful: the provider status is reported as unavailable and the workflow
  falls back to deterministic guidance where the contract permits it.

#### MCP, plugin, and host setup

- The hosted MCP surface returns structured, read-only workflow guidance
  with explicit output contracts and consistent release metadata.
- Added zero-config setup guidance for Codex, Claude Code, Cursor, VS Code,
  ChatGPT developer mode, and other supported host surfaces using each host's
  native MCP registration contract.
- Synchronized the canonical skills across the root package, plugin bundle, MCP
  bundle, manifests, and hosted submission metadata.
- MCP release verification now checks that the hosted endpoint, package version, and
  public release metadata cannot drift silently.

### 🐛 Bug Fixes

- Prevented stale case-study receipts from being accepted after implementation
  files change by filtering deleted paths from the fingerprint and requiring an
  exact current fingerprint.
- Prevented provider-unavailable runs from being reported as successful Jev
  executions; the result now exposes unavailable credentials and the permitted
  deterministic fallback.
- Prevented HLD/LLD artifacts without matching project fingerprints from being
  treated as current design evidence.
- Prevented release metadata drift between `package.json`, `package-lock.json`,
  MCP metadata, documentation, and the Git tag.
- Removed the old release-sync, release-advance, auto-tag, and npm-publish
  automation paths so two competing version authorities cannot produce
  inconsistent releases.

### 🛠️ Improvements

- Maestro now chooses the next eligible lane from persisted state and continues
  the decision-execute-verify loop without requiring manual lane-by-lane
  triggering.
- Sage records candidate evidence, selection rationale, rejected candidates, and
  confidence instead of returning a generic technology list.
- The release gate now requires a reproducible real-world case study for each
  release-scoped Meta-Architect implementation change.
- Changesets is now the only release authority: one reviewed release PR controls
  the version, changelog, npm publication, matching `v0.15.6` tag, and GitHub
  release.

### 📚 Documentation

- Updated the root, npm package, plugin, MCP, and hosted documentation surfaces
  so each README describes only its own distribution domain.
- Added release evidence, security metadata, vendor compatibility guidance,
  library-registry documentation, and the PRD/ADR implementation matrix.

### ✅ Verification

- Release verification checks package/tag alignment, installer integrity, docs
  release surfaces, MCP metadata, design fingerprints, and current Proven case
  studies.
- Formatting, targeted case-study tests, release-operation tests, MCP release
  tests, Changesets status, and whitespace checks pass for this release scope.

### ⬆️ Upgrade

```bash
npm install --global @jstn-sdk/ma@0.15.6
ma doctor
ma status
```

Existing `.ma/` state remains project-owned. Re-run `$profile` when the target
project's architecture changes so the persisted profile and diagrams are
fingerprinted against the current source.
