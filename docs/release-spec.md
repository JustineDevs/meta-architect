# v0.15.5 Requirements & Rules

## Production definition

Meta-Architect `v0.15.5` is production only when:
1. the package/install surface works
2. the in-session skill workflow from `$arch` through `$build` works
3. the release evidence matches the actual package and git tag
4. every release-scoped Meta-Architect code feature and changed capability has
   a `Proven` real-world case study with reproducible evidence

The [Real-World Case-Study Mandate](./qa/real-world-case-study.md) is a hard
release gate for Meta-Architect implementation changes. It does not apply to
unrelated documentation-only changes or downstream projects. Automated tests,
mocks, and documentation examples do not replace a representative end-to-end
workflow. Missing or failed case studies block publication of the affected MA
claim or require that claim to be narrowed.

## What `v0.15.5` must have

### 1. Canonical package/runtime path

- recommended POSIX install: download the latest installer and checksum through jsDelivr, verify the downloaded installer with `sha256sum -c`, then run `sh install.sh`
- install: `npm i -g @openai/codex@latest @jstn-sdk/ma@latest`
- optional helper launch: `ma --madmax --high`
- uninstall Meta-Architect only: `npm uninstall -g @jstn-sdk/ma`
- uninstall Meta-Architect and Codex: `npm uninstall -g @jstn-sdk/ma @openai/codex`
- runtime trigger surface:
  - `$arch`
  - `$sage`
  - `$flow`
  - `$vet`
  - `$vibe`
  - `$build`

### 2. Secondary helper path

Helper commands remain available for setup and scripted validation:
- `ma setup`
- `ma idea`
- `ma run ...`
- `ma status`
- `ma merge`
- `ma release`

`ma merge` and `ma release` are approval-only by default. `--dry-run` performs
preflight without changing release state; `--execute` is the only mode that
runs the displayed `git merge --no-ff --no-edit -- <source>` command.

### 3. State and gate contract

Canonical runtime namespace:
- `.ma/`

Canonical state files:
- `.ma/decisions.json`
- `.ma/release.json`
- `.ma/evidence/*`
- `.ma/context/*`
- `.ma/specs/*`
- `.ma/plans/*`
- `.ma/runbook.md`

### 4. Required release evidence

- `package.json` version `0.15.5`
- git tag `v0.15.5`
- `RELEASE.md`
- `CHANGELOG.md`
- `docs/qa/release-readiness-0.15.5.md`
- `docs/qa/release-issue-gates-0.15.5.json`
- green `npm run release:check`
- GitHub release asset `meta-architect_0.15.5_all.deb`
- GitHub release asset `meta-architect-0.15.5-1-any.pkg.tar.xz`
- GitHub release asset `meta-architect-0.15.5-1.noarch.rpm`
- green `npm run linux:packages:build`
- green `npm run linux:packages:smoke`
- green `npm run release:assets`

### 5. Dist-tag discipline

- stable versions such as `0.1.2` publish to npm `latest`
- prerelease versions such as `0.2.0-beta.1` must publish with explicit tags such as `beta`
- recommended alternate lanes are `next`, `beta`, and `canary`
- prerelease publication must use `npm publish --tag <lane>`
- stable publication keeps scoped public access and provenance enabled

### 6. Canonical bump and publish flow

1. Add a user-facing `.changeset/*.md` file describing the capability and
   selecting `patch`, `minor`, or `major` for `@jstn-sdk/ma`.
2. Review the Changesets release PR. It runs `changeset version`, updates the
   changelog, and mirrors the decided version into the non-package release
   surfaces.
3. Run `npm run release:verify`
4. Run `npm run release:check`
5. Build and smoke-check the Linux native packages on Linux:
   - `npm run linux:packages:build`
   - `npm run linux:packages:smoke`
- `npm run release:assets`
- `npm run release:assets:generate` creates `dist/SHA256SUMS`, `dist/sbom.spdx.json`, and `dist/release-summary.json`; `release:assets` verifies them.
- `dist/` is CI-generated and ignored by Git. GitHub Releases are the source of truth for downloadable packages; historical binaries are not retained in the repository.
8. Merge the Changesets release PR. `changesets/action@v1` publishes the npm
   package, creates the matching `v<version>` tag and GitHub release, and
   retains the generated release notes.
9. Verify dist-tags with `npm view @jstn-sdk/ma version dist-tags time --json`
10. Verify the GitHub release contains `dist/meta-architect-skills.tgz`, `meta-architect_<version>_all.deb`, `meta-architect-<version>-1-any.pkg.tar.xz`, and `meta-architect-<version>-1.noarch.rpm`
11. Deploy `mcp/meta-architect-mcp`, then run `npm run mcp:release:verify`; publication is incomplete if the hosted MCP reports a different version than `package.json`.

### 6.1 Release automation

- `.github/workflows/promote-dev.yml` creates or reuses the single `dev` to `main` promotion PR and queues auto-merge when policy allows it
- `.github/workflows/changesets.yml` opens and updates the Changesets release
  PR on `main`, then publishes the package and creates the matching tag and
  release after merge.
- `.changeset/config.json` is the Changesets contract for public access,
  GitHub changelog links, and the `main` release branch.
- `.changeset/*.md` files are the required user-facing change records; the
  Changesets release PR consumes them into `CHANGELOG.md`.
- If the repository disallows the default Actions token from creating pull requests, configure the one-time `RELEASE_BOT_TOKEN` repository secret. The token must be limited to pull-request and contents write access. Required reviews, signatures, and code scanning remain enforced.

### 6.2 Issue proof gates

Every open issue assigned to this release must be represented in the versioned release gate file. The file is a release-scoped proof manifest, not a mirror of every currently open repository issue; repository-wide issue closure requires separate GitHub issue evidence.

Production pass rule:
- issue status must be `passed`
- issue milestone must match `v0.15.5`
- implementation evidence must be present
- verification evidence must be present
- production evidence must be present
- pending, blocked, failed, or in-progress issues must continue through their loop action instead of being treated as release-ready

`npm run release:verify` enforces this file. If any issue is not production-passed, the release remains blocked.

### 7. Provenance rule

- `npm publish --provenance` is valid only from a supported cloud CI/CD provider
- The npm package trusted publisher must be configured for GitHub user
  `JustineDevs`, repository `meta-architect`, and workflow
  `.github/workflows/changesets.yml`. Changesets publishes the package from
  that workflow; no repository-owned npm version or tag script is used.
- local shell publishes are expected to fail with `Automatic provenance generation not supported for provider: null`
- use the repository publish workflow when provenance is part of the release bar
## Package diagnostics

`npm run package:doctor` (or `npm run release:doctor`) checks maintainer-facing
release and package artifacts. It is distinct from `ma doctor`, which checks
installed/user environment health.
It is intentionally separate from `ma doctor`, which checks the installed
environment, runtime state, MCP readiness, and support bundle health.
