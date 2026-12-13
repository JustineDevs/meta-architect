# Meta-Architect v0.15.6

## Summary

`v0.15.6` is a maintenance and security-alignment patch. It does not add a
new workflow lane or vendor capability.

The tagged diff contains these concrete changes:

- Upgrades the MCP runtime from `mcp-use` `2.7.0` to `2.13.1` and
  `@mcp-use/client` from `2.3.3` to `2.5.0`.
- Updates Zod to `4.6.7` and adds the Hono override `^4.13.16` for the MCP
  package dependency tree.
- Synchronizes the package, MCP server, Claude marketplace, plugin manifests,
  Obsidian manifest, support bundle, docs, demo, and release fixtures to
  `0.15.6`.
- Updates release-policy references and package-install smoke fixtures so they
  validate the `0.15.6` artifact rather than `0.15.4`.
- Carries the release-readiness and issue-gate records forward to the
  `0.15.6` filenames.

Target package state:
- npm package: `@jstn-sdk/ma@0.15.6`
- npm registry state: verified by the release publication workflow, not asserted by this source file
- publishability note: `0.15.5` is already published, so `0.15.6` is the next publishable package line
- release tag: `v0.15.6`
- GitHub release: published at
  `https://github.com/JustineDevs/meta-architect/releases/tag/v0.15.6`

## Verification

- `npm run release:check`
- CodeQL findings reviewed and remediated for the release commit
- Dependabot CodeQL Action v4 update included in the release commit
- `npm run linux:packages:build`
- `npm run linux:packages:smoke`
- `npm run release:assets`
- `npm run release:assets:generate` followed by `npm run release:assets` publishes and verifies `SHA256SUMS`, an SPDX SBOM, and `release-summary.json` alongside every asset.
- `npm run live:regression -- --output docs/qa/live-regression-0.15.6.json` with `TYPESAFE_API_KEY` validates the real provider and mutation boundary before the release job publishes assets.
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
- release docs, changelog, package metadata, and workflows all remain aligned to `v0.15.6`
- every `v0.15.6` issue in `docs/qa/release-issue-gates-0.15.6.json` is marked `passed` with implementation, verification, and production evidence
- the live regression evidence records a real Jev decision, completed source mutation, passing verification, completed execution receipt, and zero disallowed files

Current release-readiness state:
- `docs/qa/release-issue-gates-0.15.6.json` records all tracked `v0.15.6` issues as `passed` with implementation, verification, production proof, and labels
- local release gates passed before publish and must remain green for any follow-up PR
- npm and GitHub publication: verify with the release workflow and registry/release checks after publishing
- hosted MCP publication: run `npm run mcp:release:verify` after deploying `mcp/meta-architect-mcp`; it must report the same version as `package.json`
