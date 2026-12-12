# PRD 0003: Evidence-Backed Sage Candidate Research

**Status:** Implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## 1. Summary

`$sage` currently protects the evidence gate with a pinned source registry, but
candidate discovery is still mostly delegated to the agent following skill
instructions. The registry answers which sources may be used; it does not
reliably discover, compare, rank, and promote the best technology candidates
for the project's actual constraints.

This PRD defines a resource pipeline that turns architecture constraints into a
transparent candidate matrix. Discovery may find leads, but only exact upstream
repositories and primary documentation can promote a candidate toward a
recommendation. Missing or stale evidence keeps the candidate conditional or
blocked.

## 2. Problem

Sage can validate a named technology, but it is not yet a dependable technology
research system. This creates four risks:

1. A strong candidate can be missed because it is not present in a static
   dossier or the agent's initial context.
2. A popular discovery listing can receive more attention than a better-fit,
   less visible option.
3. Candidate comparisons are not consistently reproducible or explainable.
4. A source can be pinned while the actual technology capability, compatibility,
   or operational assumptions remain unknown.

## Native capability contract

Candidate research is a native Meta-Architect capability. A clean install must
be able to extract requirements, discover leads, promote candidates to primary
sources, rank them transparently, and preserve claim receipts without a user's
local research or discovery skills.

| Pack | Responsibility |
| --- | --- |
| `sage.requirement-extraction` | Convert architecture, Project DNA, and lane constraints into explicit requirements |
| `sage.resource-selection` | Apply source roles, authority, freshness, pins, and lane eligibility |
| `sage.candidate-normalization` | Create comparable candidate records and claim-level unknowns |
| `sage.upstream-promotion` | Promote leads to exact upstream repositories and primary documentation |
| `sage.ranking` | Apply the versioned rubric without upgrading evidence states |
| `sage.receipts` | Persist source locks, claim receipts, conflicts, and recommendation rationale |

External research skills may provide optional adapters or conformance fixtures,
but they cannot be required for the baseline Sage contract or unlock evidence.

## 3. Goals

- Derive explicit candidate requirements from the architecture decision, task
  contract, project DNA, technology matrix, and lane constraints.
- Discover candidates from approved sources without treating discovery as proof.
- Normalize each candidate into a comparable, machine-readable record.
- Rank candidates with a transparent, deterministic rubric tied to project
  requirements instead of popularity alone.
- Promote shortlisted candidates to exact upstream repositories and official
  documentation before recommendation.
- Record claim-level evidence, freshness, versions, licenses, conflicts,
  unknowns, tradeoffs, and migration cost.
- Fail closed when a mandatory claim is missing, stale, contradictory, or
  unsupported.
- Make the recommendation reproducible from a saved input snapshot and source
  receipt set.

## 4. Non-goals

- Automatically installing, replacing, or upgrading a dependency.
- Treating GitHub stars, rankings, or discovery listings as technical proof.
- Creating a universal technology leaderboard.
- Replacing `$arch` as the owner of system boundaries and architecture choice.
- Replacing `$vet` as the owner of security approval.
- Claiming that a candidate is production-ready without project-specific
  validation or a real-world case study.
- Mirroring external catalogs into the Meta-Architect product surface.

## 5. User workflow

Sage receives an architecture decision such as "select an HTTP framework for a
TypeScript service with streaming, schema validation, and a two-region
deployment constraint" and produces:

```text
requirements → discovery leads → normalized candidates → primary-source promotion
            → evidence checks → weighted comparison → recommendation or block
```

The user-facing result must expose:

- the constraints used;
- candidates considered and why they were included or excluded;
- the score breakdown, not only a final score;
- exact upstream mappings and versions or commits;
- claim-level evidence and freshness;
- conflicts, assumptions, and unknowns;
- the smallest probe or decision needed to unblock a candidate;
- the recommendation, tradeoffs, and next lane.

## 6. Candidate requirements

Sage must build a requirements object before discovery. Each requirement has an
ID, source, importance, verification method, and status.

Required requirement classes:

| Class | Examples |
| --- | --- |
| Capability | HTTP/2, streaming, migrations, background jobs, MCP transport |
| Runtime | Node.js version, operating system, edge/server, container model |
| Architecture | required boundaries, deployment topology, state ownership, data flow |
| Compatibility | language version, framework adapters, existing APIs, lockfile constraints |
| Security | authentication, isolation, secret handling, supply-chain controls |
| Operations | observability, rollback, recovery, scaling, support model |
| Governance | license, contribution model, compliance, data residency |
| Economics | migration effort, operating cost, vendor lock-in, team familiarity |

Architecture facts, user requirements, and explicit constraints must remain
separate from Sage's inferences and recommendations.

## 7. Resource classes

All resources must declare a role:

| Role | Purpose | Can unlock evidence? |
| --- | --- | --- |
| `project` | Current repository, lockfiles, tests, runtime probes | Yes, for project facts |
| `authoritative` | Standards, official specifications, security controls | Yes |
| `upstream` | Candidate's official repository and documentation | Yes |
| `reference` | Trusted technical guidance and maintained examples | Only for explicitly allowed claims |
| `discovery` | Catalogs, rankings, directories, trend sources | No |
| `runtime` | Reproducible installation or behavior probe | Yes, for observed behavior |

Discovery resources produce leads only. A lead must be promoted to an exact
upstream project before it can support a recommendation.

## 8. Candidate record

Each candidate must normalize to a record with this shape:

```json
{
  "candidate": "example/framework",
  "kind": "http-framework",
  "upstream": {
    "repo": "owner/repo",
    "docs": "https://example.org/docs",
    "version": "pinned-version-or-commit",
    "license": "SPDX-or-unknown"
  },
  "requirements": {
    "REQ-001": { "status": "verified", "evidence": ["claim-001"] },
    "REQ-002": { "status": "partial", "evidence": ["claim-002"] }
  },
  "claims": [],
  "maintenance": {},
  "security": {},
  "operations": {},
  "tradeoffs": [],
  "migration": {},
  "score": {
    "fit": 0,
    "evidence": 0,
    "risk": 0,
    "migration": 0,
    "total": 0,
    "rubricVersion": "1"
  },
  "status": "MISSING",
  "blockers": [],
  "nextEvidence": []
}
```

The canonical record must distinguish `VERIFIED`, `PARTIAL`, `MISSING`, and
`CONFLICTING`. A score never upgrades a candidate's evidence status.

## 9. Evidence and promotion rules

- Candidate discovery is never approval evidence.
- Every material claim maps to a source, locator, retrieval time, and version or
  commit when the source is versioned.
- Official documentation and exact upstream repositories outrank summaries.
- A repository mapping is not enough to prove every capability claim.
- Version-sensitive claims require a checked version or commit.
- A source is stale when it exceeds its declared freshness policy or no longer
  matches the pinned content digest.
- Conflicting primary sources remain `CONFLICTING` until resolved.
- Package presence, download counts, stars, and a successful import do not prove
  suitability.
- Runtime probes may prove observed behavior only; they do not prove security,
  licensing, or long-term maintenance.
- A recommendation is allowed only when all mandatory requirements are
  `VERIFIED` or explicitly accepted as conditional by the architecture gate.

## 10. Ranking rubric

Ranking is a decision aid, not an approval shortcut. The default rubric is:

| Dimension | Default weight | Meaning |
| --- | ---: | --- |
| Requirement fit | 35 | Meets the project's explicit capabilities and constraints |
| Evidence quality | 20 | Primary sources, exact mapping, freshness, claim coverage |
| Security and trust | 15 | Security posture, controls, advisories, supply-chain fit |
| Operational fit | 10 | Deployment, observability, recovery, supportability |
| Maintenance | 10 | Release health, activity, ownership, compatibility signals |
| Migration cost | 10 | Integration effort, lock-in, rollback, team impact |

Weights may be changed only by an explicit task or architecture decision. The
result must show each dimension and the reason for every deduction.

## 11. Outputs and storage

Sage must produce:

- `.ma/specs/evidence.md` for the human-readable dossier;
- `.ma/evidence/sage/candidate-matrix.json` for normalized candidates;
- `.ma/evidence/sage/claim-receipts.jsonl` for claim-level provenance;
- `.ma/evidence/sage/source-lock.json` for promoted source identity and pins;
- a lane receipt containing the recommendation, blockers, score breakdown, and
  next trigger.

Generated artifacts must exclude credentials, private paths, and raw secrets.

## 12. Integration with lanes

```text
$profile → $arch → $sage → $flow → $vet → $tdd → $build
```

`$arch` supplies requirements and tradeoffs. `$sage` evaluates technology
candidates. `$flow` validates runtime behavior. `$vet` validates security and
supply-chain controls. `$build` may not override a missing Sage receipt.

Sage can recommend a candidate but cannot approve architecture, security, or
release readiness.

## 13. Acceptance criteria

- [ ] Requirements are derived and shown before candidate ranking.
- [ ] Discovery leads are separated from evidence sources in code and output.
- [ ] At least two candidates can be compared using the same rubric.
- [ ] Every score dimension has a reason and evidence status.
- [ ] Candidates can be promoted to exact upstream repositories and pinned
      documentation.
- [ ] Stale, conflicting, missing, and unlicensed evidence fail closed.
- [ ] A package that merely exists cannot unlock a recommendation.
- [ ] Runtime probes are isolated, bounded, and reported as observed behavior.
- [ ] Output is deterministic for the same project snapshot, resource snapshot,
      rubric version, and task contract.
- [ ] Sensitive values and local machine paths are redacted.
- [ ] A real-world case study evaluates Sage on Meta-Architect and one
      technology-selection task from another project.
- [ ] Documentation explains how to add a source, change freshness policy, and
      challenge a recommendation.

## 14. Open questions

- Which discovery providers should be enabled by default, and what rate limits
  apply?
- Should runtime probes run locally only, or through a separate sandbox?
- What freshness windows are appropriate for releases, security advisories, and
  maintenance signals?
- Which claims may be accepted as conditional when the project has no runtime
  environment yet?
