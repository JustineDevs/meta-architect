#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractReleaseNotes(changelog, version) {
  const heading = new RegExp(`^##\\s+v?${escapeRegExp(version)}\\s*$`, "m");
  const match = heading.exec(changelog);
  if (!match) {
    throw new Error(`No changelog entry found for ${version}`);
  }

  const start = match.index;
  const nextHeading = /^##\s+/gm;
  nextHeading.lastIndex = start + match[0].length;
  const next = nextHeading.exec(changelog);
  return changelog.slice(start, next?.index ?? changelog.length).trim();
}

export function appendDistributionAssets(notes, version) {
  return `${notes}

### 📦 Distribution assets

This release includes the validated package and evidence artifacts:

- \`jstn-sdk-ma-${version}.tgz\` — npm package archive
- \`meta-architect-skills.tgz\` — portable skills bundle
- \`meta-architect_${version}_all.deb\` — Debian and Ubuntu
- \`meta-architect-${version}-1.noarch.rpm\` — Fedora and openSUSE
- \`meta-architect-${version}-1-any.pkg.tar.xz\` — Arch Linux
- \`linux-package-manifest.json\` — native package manifest
- \`SHA256SUMS\` — artifact checksums
- \`sbom.spdx.json\` — dependency inventory
- \`release-summary.json\` — release artifact manifest

Package installation does not require a TypeSafe credential. The credential is used only by the separate live-provider regression gate.`;
}

function parseArgs(argv) {
  const args = new Map();
  for (let index = 2; index < argv.length; index += 1) {
    if (!argv[index].startsWith("--")) continue;
    args.set(argv[index].slice(2), argv[index + 1]);
    index += 1;
  }
  return args;
}

export function generateReleaseNotes({ version, changelogPath, outputPath }) {
  const changelog = fs.readFileSync(changelogPath, "utf8");
  const notes = appendDistributionAssets(extractReleaseNotes(changelog, version), version);
  fs.writeFileSync(outputPath, `${notes}\n`);
  return notes;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv);
  const version = args.get("version")?.replace(/^v/, "") ?? process.env.RELEASE_VERSION;
  const outputPath = args.get("output") ?? path.join(process.cwd(), "release-notes.md");
  if (!version) throw new Error("Usage: release-notes.mjs --version <version> [--output <path>]");
  generateReleaseNotes({
    version,
    changelogPath: path.join(repositoryRoot, "CHANGELOG.md"),
    outputPath,
  });
}
