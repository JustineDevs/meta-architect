# Meta-Architect v0.15.4

## Summary

TypeSafe is optional for the core local workflow. When no credential is
configured, Maestro uses the bounded local policy and records that Jev was not
used; live Jev routing remains available when configured.

This patch release ships:
- vendor-aware goal and ultragoal orchestration with dry-run and authority
  boundaries preserved;
- regression coverage and a public vendor-orchestration contract;
- a complete public documentation refresh across setup, concepts, guides,
  operations, and reference pages;
- plain-language evidence and host-surface diagrams for non-technical readers;
- canonical metadata, Open Graph previews, `robots.txt`, and `sitemap.xml` for
  the hosted docs site;
- a complete skill-installation guide that explains npm, plugin, and external
  index source-of-truth boundaries;
- package, plugin, MCP, docs, and release surfaces aligned to `v0.15.4`.

Target package state:
- npm package: `@jstn-sdk/ma@0.15.4`
- npm registry state: verified by the release publication workflow, not asserted by this source file
- publishability note: `0.15.3` is already published, so `0.15.4` is the next publishable package line
- release tag: `v0.15.4`
- GitHub release: pending publish for `v0.15.4`

## Verification

- `npm run release:check`
- CodeQL findings reviewed and remediated for the release commit
- Dependabot CodeQL Action v4 update included in the release commit
- `npm run linux:packages:build`
- `npm run linux:packages:smoke`
- `npm run release:assets`
- `npm run release:assets:generate` followed by `npm run release:assets` publishes and verifies `SHA256SUMS`, an SPDX SBOM, and `release-summary.json` alongside every asset.
- `npm run live:regression -- --output docs/qa/live-regression-0.15.4.json` with `TYPESAFE_API_KEY` validates the real provider and mutation boundary before the release job publishes assets.
- Release binaries are generated in CI and published to the GitHub Release; `dist/` is intentionally not tracked, so stale versioned files cannot accumulate in Git.
- `npm publish --dry-run --access public --ignore-scripts`
- installed-package setup and launch smoke
- autonomous manager and helper/gated regression coverage through `npm test`

## Operational bar

This release is only considered real if:
- `@jstn-sdk/ma@latest` installs cleanly
- `ma --madmax --high` delegates into Codex as expected
- `ma setup` creates the documented `.ma` runtime surfaces
- `$maestro` remains the only umbrella surface
- helper skills stay non-gating and Meta-Architect-owned
- the gated workflow remains coherent from `$arch` to `$build`
- native playbooks and support-bundle references load correctly
- release docs, changelog, package metadata, and workflows all remain aligned to `v0.15.4`
- every `v0.15.4` issue in `docs/qa/release-issue-gates-0.15.4.json` is marked `passed` with implementation, verification, and production evidence
- the live regression evidence records a real Jev decision, completed source mutation, passing verification, completed execution receipt, and zero disallowed files

Current release-readiness state:
- `docs/qa/release-issue-gates-0.15.4.json` records all tracked `v0.15.4` issues as `passed` with implementation, verification, production proof, and labels
- local release gates passed before publish and must remain green for any follow-up PR
- npm and GitHub publication: verify with the release workflow and registry/release checks after publishing
- hosted MCP publication: run `npm run mcp:release:verify` after deploying `mcp/meta-architect-mcp`; it must report the same version as `package.json`
