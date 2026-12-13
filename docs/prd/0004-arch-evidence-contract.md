# PRD 0004: Evidence-Backed Architecture Design Contract

**Status:** Implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Strengthen `$arch` from an architecture-writing skill into a project-grounded
design contract. `$arch` must derive constraints from Project DNA and the task,
select an applicable architecture style with evidence, and produce precise HLD,
LLD, boundaries, contracts, data ownership, tradeoffs, and rollback decisions.

## Problem

Architecture styles and glossaries can make a design sound credible while
leaving ownership, workload assumptions, failure behavior, and implementation
contracts undefined. A static style reference is useful guidance, but it does
not prove that a style fits this project.

## Native capability contract

The architecture capabilities required by this PRD ship inside Meta-Architect
and are available on a clean install. Local or third-party skills may inform
the design of a capability pack during research, but `$arch` must not depend on
their presence, filesystem path, prompt wording, or vendor host.

| Pack | Responsibility |
| --- | --- |
| `arch.project-profile` | Read Project DNA and distinguish observations, documentation, assumptions, and unknowns |
| `arch.style-selection` | Compare applicable architecture styles against requirements and tradeoffs |
| `arch.hld-lld` | Produce precise component, deployment, data, API, event, and state contracts |
| `arch.boundary-review` | Assign ownership, failure behavior, security responsibility, and operational responsibility to every boundary |
| `arch.diagramming` | Produce readable HLD/LLD diagrams tied to the same machine-readable design model |

If a native pack cannot run, `$arch` records a capability gap and does not
silently substitute an untracked installed skill. External skills are optional
research inputs, never a prerequisite for the lane.

## Goals

- Extract users, workloads, quality attributes, constraints, and non-goals.
- Use `$profile` to compare documented structure with observed code structure.
- Evaluate architecture styles against explicit requirements and tradeoffs.
- Produce HLD and LLD artifacts with typed boundaries, data ownership, state,
  failure paths, security controls, observability, and migration steps.
- Link every material decision to project evidence, external guidance, or an
  explicit assumption.
- Reject vague designs, unbounded workloads, unnamed owners, and placeholder
  contracts.

## Required outputs

- `architecture-decision.json` and a readable architecture brief;
- HLD component and deployment diagrams;
- LLD contracts, data model, state model, and failure sequences;
- style comparison and rejected alternatives;
- risk register, migration plan, rollback boundary, and open questions;
- evidence map and exact next trigger, normally `$sage`.

## Evidence rules

- The Software Architecture Guild source informs the style vocabulary, not the
  decision itself.
- A style is selected only when tied to requirements and project evidence.
- Project observations outrank stale documentation when they conflict, but the
  conflict must be reported.
- Unknown values remain unknown; `$arch` must not invent traffic, latency,
  retention, or team-size assumptions.
- Every boundary has one owner, a contract, and a failure behavior.

## Acceptance criteria

- [ ] HLD and LLD are machine-validatable and separately identifiable.
- [ ] Workload assumptions include units, ranges, and confidence.
- [ ] Components, data ownership, APIs/events, state transitions, and failure
      paths are explicit.
- [ ] At least one rejected architectural alternative is documented.
- [ ] `$profile` evidence and documentation drift are visible.
- [ ] Missing requirements block or create explicit open questions.
- [ ] A real-world case study designs and reviews one Meta-Architect change and
      one unrelated system.

## Non-goals

`$arch` does not select final dependencies, approve security, implement code, or
declare release readiness.
