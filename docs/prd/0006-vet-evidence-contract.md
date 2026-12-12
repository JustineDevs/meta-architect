# PRD 0006: Evidence-Backed Security and Trust Review

**Status:** Partially implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Strengthen `$vet` into a threat-to-control verification contract. It must map
assets, actors, trust boundaries, permissions, data paths, dependencies, and
abuse cases to concrete controls, owners, and verification evidence.

## Problem

Security checklists can report many items without proving an attack path is
closed. "Read-only" or "internal" claims are especially unsafe when actual
routes, tools, logs, dependencies, and deployment configuration are not checked.

## Native capability contract

The baseline trust and security review ships inside Meta-Architect. A clean
install must include native Vet packs for scope routing, threat modeling,
API/identity, input/output safety, secrets/privacy, supply chain, WebMCP,
authorized adversarial review, and incident readiness. The detailed composition
and external-reference policy is defined in
[`PRD 0010`](./0010-vet-security-skill-composition.md).

External skills may provide research references or explicit adapters, but they
are never required to run the security gate and cannot set its verdict.

## Goals

- Identify assets, actors, trust boundaries, entry points, and privilege changes.
- Trace sensitive data through input, storage, logs, tools, and responses.
- Review authentication, authorization, injection, replay, confused deputy,
  secret exposure, dependency, privacy, and supply-chain risks.
- Map findings to controls, owners, severity, verification method, residual risk,
  and release impact.
- Use version-pinned ASVS and SLSA evidence without treating standards as proof
  of implementation.

## Required outputs

- threat model and trust-boundary diagram;
- asset and sensitive-data inventory;
- abuse-case matrix;
- control-to-code/configuration/test mapping;
- blockers, accepted risks, remediation owners, and review triggers;
- security receipt and exact next trigger, normally `$vibe`.

## Evidence rules

- Every material finding must name an attack path and impact.
- A standard citation does not prove a control exists.
- Tool annotations and route behavior must match actual implementation.
- Critical findings block progress; accepted risks require rationale, scope, and
  a review date or trigger.
- Secrets never enter receipts, prompts, diagrams, or shared artifacts.

## Acceptance criteria

- [ ] Trust boundaries and permission changes are explicit.
- [ ] Sensitive data flows include logs, tools, error paths, and outbound data.
- [ ] Findings map to controls and executable or inspectable verification.
- [ ] Read-only claims are checked against routes, tools, and deployment behavior.
- [ ] Dependency, license, advisory, and build provenance risks are represented.
- [ ] A real-world case study verifies one hosted surface and one local service.

## Non-goals

`$vet` does not replace a professional penetration test, certify compliance, or
own architecture, UX, or release decisions.
