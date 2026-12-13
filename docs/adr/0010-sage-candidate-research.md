# ADR 0010: Make Sage Candidate Research Evidence-Aware and Deterministic

**Status:** Proposed
**Date:** 2026-12-11
**Decision owners:** Meta-Architect maintainers

## Context

`$sage` already prevents discovery sources from directly unlocking evidence and
requires pinned source content for verified claims. However, its source registry
is primarily a static allowlist. The skill instructions tell the agent how to
search and compare technologies, but the runtime does not yet provide a
deterministic candidate model, explicit requirement extraction, transparent
ranking, or promotion workflow.

This means Sage is stronger at validating a candidate that has already been
named than at finding the best candidate for a project's actual architecture,
operational constraints, and technology inventory.

Sage must also remain complete on a clean install. A user's installed research
skill, discovery connector, or vendor prompt cannot be the hidden dependency
behind a technology recommendation.

## Decision

We will add an evidence-aware Sage research pipeline with these boundaries:

1. Build an explicit requirement set from the task contract, project context,
   `$profile`, architecture decision, and lane constraints.
2. Use resources by declared role: project, authoritative, upstream, reference,
   discovery, or runtime.
3. Allow discovery resources to produce candidate leads only.
4. Normalize every shortlisted candidate into a candidate matrix with claims,
   requirement coverage, tradeoffs, maintenance, security, operations, and
   migration data.
5. Promote each serious candidate to an exact upstream repository and primary
   documentation before treating its claims as evidence.
6. Pin source identity, version or commit, content digest where available,
   retrieval time, and freshness policy in a source lock.
7. Rank candidates with a versioned, transparent rubric. Ranking may order
   candidates but may never upgrade `MISSING`, `PARTIAL`, or `CONFLICTING` to
   `VERIFIED`.
8. Keep a recommendation conditional or blocked when mandatory claims are not
   verified.
9. Store canonical JSON and claim receipts under `.ma/evidence/sage`; derive
   human-readable evidence documentation from those records.
10. Pass Sage's recommendation to `$flow`, while preserving `$arch` as the
    architecture authority and `$vet` as the security authority.

The pipeline ships as native Sage capability packs for requirement extraction,
resource selection, candidate normalization, upstream promotion, deterministic
ranking, and receipts. External skills may be used as optional research
references or explicit adapters, but their presence is never required and their
output is never authoritative until converted to the native receipt contract.

## Alternatives considered

- **Require local research skills:** rejected because clean installs and hosted
  runs would not have the same candidate coverage.
- **Treat discovery catalogs as the built-in source of truth:** rejected because
  discovery is a lead generator, not technical proof.
- **Let an external skill write the recommendation directly:** rejected because
  evidence state, source pins, conflicts, and freshness would be lost.

## Evidence states

Sage will use four states:

- `VERIFIED`: the exact claim is supported by an eligible, sufficiently fresh
  source or a bounded runtime observation.
- `PARTIAL`: the candidate is mapped, but one or more required claims remain
  incomplete.
- `MISSING`: no trustworthy evidence supports the claim.
- `CONFLICTING`: eligible sources disagree and the conflict is unresolved.

An evidence score is not a substitute for these states.

## Source authority

The source registry remains provenance control. It will gain resource metadata
needed for discovery and promotion, but it will not become a raw mirror of
external catalogs. New resources must declare their role, allowed lanes,
required claims, freshness behavior, and license attribution.

The system will separate:

```text
resource eligibility → candidate discovery → upstream promotion → claim proof
```

This prevents an attractive catalog entry from becoming a technology decision.

## Ranking policy

The default rubric is versioned and explainable:

- requirement fit: 35%;
- evidence quality: 20%;
- security and trust: 15%;
- operational fit: 10%;
- maintenance: 10%;
- migration cost: 10%.

The rubric is a comparison aid only. Mandatory requirements and evidence states
remain hard gates. A candidate with a high score but missing security evidence
must remain blocked.

## Runtime probe policy

Runtime probes are optional, bounded, isolated, and reproducible. They may prove
that a behavior was observed under a stated environment. They cannot prove
license compatibility, security posture, maintenance health, or universal
production suitability.

No probe may install or mutate the user's project without an explicit build
scope and an approval boundary.

## Privacy and safety

- Do not send credentials, secrets, private source, or unredacted machine paths
  to discovery or evidence resources.
- Keep remote source retrieval isolated from the user's working tree.
- Do not execute candidate code as part of ordinary source verification.
- Keep source attribution and license information with every promoted source.
- Never let a discovery result, score, or package-presence check unlock a gate.
- Never describe a recommendation as a security, compliance, or production
  certification.

## Consequences

### Positive

- Sage can find candidates instead of depending on a static shortlist.
- Recommendations become explainable and reproducible.
- Better candidates are less likely to be missed because they are absent from a
  curated dossier.
- Stale and contradictory evidence becomes visible instead of silently blended.
- `$profile`, `$arch`, `$sage`, and `$flow` have a clear evidence handoff.

### Costs

- Candidate research requires more source calls and more storage.
- Resource freshness and source attribution need maintenance.
- Ranking can expose uncertainty instead of producing a convenient answer.
- Runtime probes require isolation and may not be available in every host.

## Rejected alternatives

- **Keep only the static dossier:** protects provenance but misses relevant
  candidates and does not solve selection quality.
- **Use popularity or trend rankings as the selector:** fast but not evidence of
  capability, security, compatibility, or operational fit.
- **Let the model choose from unstructured search results:** difficult to audit,
  non-deterministic, and vulnerable to source confusion.
- **Use a single universal technology score:** hides project-specific priorities
  and encourages false precision.
- **Automatically install and benchmark every candidate:** unsafe, expensive,
  and outside Sage's evidence-gathering responsibility.

## Verification requirements

- Validate the candidate and claim schemas.
- Test deterministic ranking with fixed requirements and source snapshots.
- Test that discovery resources cannot unlock evidence.
- Test missing, stale, conflicting, unpinned, and license-unknown claims.
- Test exact upstream promotion and source-lock generation.
- Test redaction of credentials and local paths.
- Test isolated runtime probes and their limited claim scope.
- Run a real-world case study on Meta-Architect and one unrelated technology
  selection task before calling the feature complete.
