# Real-World Case-Study Mandate

## Rule

When Meta-Architect itself implements or changes code, no feature, capability,
lane behavior, vendor integration, or related release claim is considered real,
complete, or release-ready until it has passed a realistic case study against
the user workflow it is intended to support.

This mandate applies to Meta-Architect's own runtime, skills, MCP server,
vendor adapters, CLI, packaging, and release behavior. It does not apply to
unrelated documentation-only edits, repository administration, or projects
that Meta-Architect is helping a user build.

Unit tests, type checks, mocks, fixture-only tests, and documentation examples
are necessary but do not satisfy this mandate by themselves. They prove local
contracts; the case study proves that the capability works end to end in a
representative environment.

## Required case study

Every changed Meta-Architect feature or capability must have a reproducible
case study with:

1. **Scenario** — a concrete user, project, goal, and operating constraints.
2. **Starting state** — the actual inputs, installed surface, configuration,
   and relevant runtime state.
3. **User action** — the exact command, prompt, vendor action, or API request.
4. **Expected outcome** — the observable behavior required for success.
5. **Observed outcome** — what actually happened, including failures.
6. **Evidence** — commands, receipts, screenshots, logs, URLs, or artifact
   paths that another maintainer can inspect and rerun.
7. **Environment boundary** — versions, host/vendor, platform, network and
   credential assumptions. Secrets must never be included.
8. **Limitations** — unsupported hosts, manual steps, stale evidence, or
   remaining defects.

The scenario must exercise the public surface being claimed. For example, an
MCP capability requires a real MCP client request; a vendor integration
requires the actual vendor contract or runtime; a lane change requires a real
project goal that reaches the affected lane; and a release claim requires a
clean package or deployment consumer.

## Status vocabulary

- **Proven** — the case study passed and its evidence is reproducible.
- **Partial** — only part of the intended surface passed; the claim must be
  narrowed explicitly.
- **Blocked** — the case study could not run or a required outcome failed.
- **Not tested** — no real case study exists; the capability must not be
  described as working or release-ready.

Only **Proven** satisfies the release bar. A passing automated suite cannot
upgrade `Partial`, `Blocked`, or `Not tested` to `Proven`.

## Case-study record

Store the record in the relevant release-readiness document or under
`docs/qa/case-studies/` using this structure:

```markdown
# Case study: <capability>

Status: Proven | Partial | Blocked | Not tested
Release: <version or next release>
Owner: <maintainer>
Date: <UTC date>

## Scenario
<Realistic user and project situation>

## Starting state
<Inputs, versions, host, configuration, and runtime state>

## User action
```text
<Exact command, prompt, request, or vendor action>
```

## Expected outcome
<Observable success criteria>

## Observed outcome
<What happened>

## Evidence
- `<command or URL>` — <result>
- `<artifact, receipt, log, or screenshot path>` — <what it proves>

## Limitations
<Known gaps and unsupported conditions>
```

## Release enforcement

Before merging or publishing a code change to Meta-Architect, the PR must link
its case-study record. Before publishing a release, every release-scoped
Meta-Architect feature and changed capability must have a `Proven` case study
or an explicit narrowed release claim. Missing or failed case studies block
the affected Meta-Architect claim; they are not release-notes wording
problems.
