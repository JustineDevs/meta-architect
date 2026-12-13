# PRD and ADR implementation matrix

This matrix is the release audit for the pending design documents. “Implemented”
means the native runtime contract, artifact, and automated coverage exist in
this repository. “Evidence gap” means the implementation deliberately does not
claim an external or human-only result that was not exercised.

| Design record | Native implementation | Verification | Evidence boundary |
| --- | --- | --- | --- |
| PRD 0001 / ADR 0008 — HLD and LLD | `src/skills.js`, `src/runtime/design-contract.js`, `src/runtime-artifacts.js` | `test/design-contract.test.js`, `test/full-flow.test.js`, `$arch` case study | Local Meta-Architect design path is proven; unrelated-system review remains a separate case study. |
| PRD 0002 / ADR 0009 — Project DNA | `src/runtime/project-profile.js`, `skills/profile/SKILL.md` | `test/project-profile.test.js`, pinned GitHub profile run | Local and pinned GitHub analysis are proven; production deployment topology is reported unknown when not observed. |
| PRD 0003 / ADR 0010 — Sage research | `src/runtime/sage-research.js`, `$sage` integration | `test/sage-research.test.js` | Promotion, conflict, ranking, and redaction contracts are proven; a live external technology-selection run still requires an available source endpoint. |
| PRD 0004 / ADR 0011 — Arch evidence | `src/skills.js`, architecture artifacts | `test/full-flow.test.js`, `$arch` run | Workload assumptions, alternatives, open questions, and profile drift are emitted; unknowns remain blockers or questions. |
| PRD 0005 / ADR 0012 — Flow evidence | `src/skills.js`, flow artifact rendering | `test/full-flow.test.js`, `npm run demo:smoke` | Failure matrix generation is proven; a real external outage/recovery experiment is not claimed by the local smoke run. |
| PRD 0006 / ADR 0013 — Vet evidence | `src/skills.js`, Vet artifacts | `test/full-flow.test.js` | Read-only native composition is proven; hosted public-surface and professional penetration testing are outside this checkout. |
| PRD 0007 / ADR 0014 — Vibe evidence | `src/skills.js`, WCAG-mapped artifact rendering | `npm run demo:smoke`, `npm run skills:validate` | Machine-visible states and accessibility checks are emitted; human/plugin completion still needs a real host receipt. |
| PRD 0008 / ADR 0015 — TDD evidence | `src/runtime/tdd-contract.js`, `$tdd` integration | `test/tdd-contract.test.js`, committed case study | Positive/negative behavior, traceability, fixture safety, and limits are proven. |
| PRD 0009 / ADR 0016 — Build/release evidence | existing build/release gate plus case-study gate | `npm run release:verify`, package dry run, case-study verification | Package release path is proven; deployment health is only claimed when a deployment receipt exists. |
| PRD 0010 / ADR 0017 — Vet skill composition | `src/runtime/vet-composition.js`, Vet integration | `test/vet-composition.test.js` | Native packs, provenance-preserving merge, and red-team authorization are proven; no offensive live probe is implied. |
| PRD 0011 / ADR 0018 — Zero-config bootstrap | `src/bootstrap.js`, `src/prelaunch.js`, `bin/ma.js` | `test/bootstrap-scope.test.js`, `ma bootstrap --dry-run --json` | Global skill scope is the default; `.ma/` remains project-local. Vendor registration stays manual when no official adapter exists. |

## Current release gate

- `npm run check` — passed.
- `npm run skills:validate` — all bundled lanes valid.
- `npm run plugin:verify` — passed.
- `npm run release:verify` — passed for package `@jstn-sdk/ma@0.15.5`.
- `node bin/ma.js case-study verify` — passed with the current implementation
  fingerprint.
- `npm run mcp:release:verify` — the replacement endpoint responds to MCP
  initialize, but the deployed server reports `0.15.2` while this checkout is
  `0.15.5`; release verification correctly fails closed on that deployment
  drift. The local verifier and version-drift tests remain covered by
  `test/mcp-release-verify.test.js`.

The matrix intentionally does not convert unavailable external evidence into a
passing claim. A future release can narrow or close each boundary by adding the
corresponding real case-study receipt.
