# ADR 0016: Make Build the Bounded Release Evidence Contract

**Status:** Proposed
**Date:** 2026-12-11

## Context

A successful local build does not prove that upstream gates passed, artifacts
are correct, deployment is healthy, or rollback works. `$build` must separate
implementation readiness from release readiness.

Release verification must not depend on whichever deployment or packaging skills
happen to be installed on one developer machine. Otherwise a clean install or
hosted run could incorrectly appear release-ready.

## Decision

`$build` will consume and validate upstream receipts, select one narrow reversible
slice, and own `.ma/plans/build.md` and build status. It will verify tests,
static checks, artifact contents, versions, provenance, deployment health, and
rollback according to scope. External mutations remain explicit approval
boundaries.

Build cannot invent evidence, override security blockers, silently publish, or
claim supply-chain levels without matching proof.

Meta-Architect will ship native packs for receipt ingestion, implementation
checks, artifact integrity, deployment health, rollback readiness, and approval
boundaries. Vendor commands may be used through explicit adapters, but the
native receipt schema and approval policy remain the source of truth.

## Alternatives considered

- **Require local deployment/release skills:** rejected because release checks
  would vary by workstation.
- **Treat a successful vendor command as proof:** rejected because exit status
  does not prove artifact contents, health, or rollback.
- **Allow Build to publish automatically:** rejected because production mutation
  remains an explicit approval boundary.

## Consequences

Release claims become slower but defensible. Every release path needs fresh
verification and a rollback boundary. A build can be implementation-ready while
still blocked for publication.

## Verification

Test missing and contradictory receipt handling, artifact and version checks,
deployment health, rollback, approval boundaries, and a real package or
deployment case study.
