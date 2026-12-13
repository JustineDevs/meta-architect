# PRD 0009: Evidence-Backed Build and Release Readiness

**Status:** Partially implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Strengthen `$build` into the final bounded execution and release-readiness
contract. It must consume upstream lane receipts, select the narrowest reversible
slice, verify artifacts and deployment behavior, and refuse publication when
required evidence is stale or missing.

## Problem

Implementation readiness is often confused with release readiness. A successful
local build does not prove package contents, version alignment, provenance,
deployment health, rollback, or production behavior.

## Native capability contract

Build and release verification is a native Meta-Architect responsibility. A
clean install must be able to validate readiness without a user's local release,
deployment, or supply-chain skills. Vendor-specific helpers may be used as
adapters, but the native receipt and approval boundaries remain authoritative.

| Pack | Responsibility |
| --- | --- |
| `build.receipt-ingestion` | Validate freshness, ownership, consistency, and provenance of upstream lane receipts |
| `build.implementation-checks` | Verify tests, types, lint, build output, and changed-surface scope |
| `build.artifact-integrity` | Inspect package contents, versions, generated files, and reproducibility markers |
| `build.deployment-health` | Verify endpoint health and runtime behavior under named deployment conditions |
| `build.rollback-readiness` | Confirm rollback target, owner, trigger, and bounded recovery evidence |
| `build.approval-boundary` | Keep publish, deploy, delete, and production mutations explicitly gated |

If a native pack cannot verify a claim, Build records the claim as unresolved;
it never treats an external command's successful exit as release proof.

## Goals

- Read and validate architecture, Sage, Flow, Vet, Vibe, and TDD receipts.
- Classify unresolved items as blockers, bounded implementation work, or
  accepted risk.
- Select one narrow, testable, reversible build slice.
- Verify source changes, tests, type/lint/build output, artifacts, provenance,
  deployment, monitoring, and rollback according to scope.
- Keep publishing, deploying, deleting, or rewriting user state behind explicit
  approval boundaries.

## Required outputs

- `.ma/plans/build.md` with scope, inputs, changed surfaces, acceptance checks,
  rollback boundary, and ownership;
- build and test receipts;
- artifact/package/provenance receipt;
- deployment and health evidence when applicable;
- release verdict with blockers, accepted risks, and exact next action.

## Evidence rules

- Ready means implementable and testable, not automatically releasable.
- Every external mutation names its target, owner, approval boundary, and
  rollback path.
- Package contents and version alignment are checked from the actual artifact.
- A deployment command succeeding is not proof of healthy behavior.
- SLSA or other supply-chain levels are never claimed without matching evidence.
- Fresh verification is required after repair or upstream receipt changes.

## Acceptance criteria

- [ ] Build rejects missing or contradictory upstream receipts.
- [ ] The chosen slice has explicit scope and rollback.
- [ ] Tests, static checks, artifacts, and package contents are verified.
- [ ] Deployment health and rollback are tested for deployment changes.
- [ ] Publish and production actions remain approval-gated.
- [ ] Release evidence identifies known gaps and does not overstate readiness.
- [ ] A real-world case study verifies a package or deployment release path.

## Non-goals

`$build` does not invent technology evidence, override security blockers, or
silently publish or deploy.
