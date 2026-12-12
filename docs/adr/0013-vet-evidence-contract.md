# ADR 0013: Make Vet a Threat-to-Control Verification Contract

**Status:** Proposed
**Date:** 2026-12-11

## Context

Security checklists and standard citations do not prove that an implementation
protects its assets. Read-only claims, tool metadata, routes, logs, and
deployment configuration must be checked against actual behavior.

The baseline review must work after a clean installation and in hosted runs.
User-installed security prompts may inform research, but they cannot be a
hidden dependency for security coverage.

## Decision

`$vet` will model assets, actors, trust boundaries, permissions, sensitive data,
abuse cases, controls, owners, verification methods, and residual risk. Findings
must map to concrete attack paths and impact. Version-pinned ASVS and SLSA
references provide control vocabulary, while implementation and runtime evidence
prove the product claim.

Critical findings block progress. Accepted risks require scope, rationale, owner,
and a review trigger. Secrets are excluded from all receipts.

The native Vet capability packs defined by ADR 0017 provide the baseline review.
External security skills remain optional references or explicit adapters and
cannot directly change the Vet verdict.

## Consequences

Security decisions become auditable and actionable, but the lane cannot be a
generic checklist or a compliance certification. Professional testing remains
outside this contract.

## Verification

Verify trust-boundary diagrams, control mappings, read-only behavior, dependency
and provenance claims, and real-world hosted and local security cases.
