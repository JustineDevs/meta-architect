#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const packageJsonPath = path.join(root, "package.json");
const nextVersion = JSON.parse(fs.readFileSync(packageJsonPath, "utf8")).version;

function readPreviousVersion() {
  try {
    return JSON.parse(execFileSync("git", ["show", "HEAD:package.json"], { encoding: "utf8" }))
      .version;
  } catch {
    return nextVersion;
  }
}

const previousVersion = readPreviousVersion();
if (previousVersion === nextVersion) {
  console.log(`Release surfaces already use ${nextVersion}.`);
  process.exit(0);
}

const jsonVersions = [
  ["package-lock.json", ["version", "packages."]],
  ["apps/docs/package.json", ["version"]],
  ["apps/docs/package-lock.json", ["version", "packages."]],
  ["mcp/meta-architect-mcp/package.json", ["version"]],
  ["mcp/meta-architect-mcp/package-lock.json", ["version", "packages."]],
  ["plugins/meta-architect/.app.json", ["version"]],
  ["plugins/meta-architect/.codex-plugin/plugin.json", ["version"]],
  ["plugins/meta-architect/.claude-plugin/plugin.json", ["version"]],
  ["plugins/meta-architect/obsidian/manifest.json", ["version"]],
  ["plugins/meta-architect/plugin.json", ["version"]],
  ["support-bundle.json", ["bundleVersion"]],
  [".claude-plugin/marketplace.json", ["metadata.version"]],
];

function updateJson(relativePath, selectors) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) return;
  const value = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (selectors.includes("version") && typeof value.version === "string")
    value.version = nextVersion;
  if (selectors.includes("bundleVersion") && typeof value.bundleVersion === "string")
    value.bundleVersion = nextVersion;
  if (selectors.includes("metadata.version") && value.metadata?.version)
    value.metadata.version = nextVersion;
  if (selectors.includes("packages.") && value.packages?.[""]?.version)
    value.packages[""].version = nextVersion;
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

for (const [file, selectors] of jsonVersions) updateJson(file, selectors);

const textFiles = [
  "README.md",
  "RELEASE.md",
  "COVERAGE.md",
  "DEMO.md",
  "docs/README.md",
  "docs/release-spec.md",
  "plugins/meta-architect/README.md",
  "example/usage-workflow.md",
];
for (const relativePath of textFiles) {
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) continue;
  const content = fs.readFileSync(filePath, "utf8");
  fs.writeFileSync(
    filePath,
    content
      .split(`v${previousVersion}`)
      .join(`v${nextVersion}`)
      .split(previousVersion)
      .join(nextVersion),
  );
}

const mcpIndexPath = path.join(root, "mcp/meta-architect-mcp/index.ts");
if (fs.existsSync(mcpIndexPath)) {
  const content = fs.readFileSync(mcpIndexPath, "utf8");
  fs.writeFileSync(
    mcpIndexPath,
    content.replace(`version: "${previousVersion}"`, `version: "${nextVersion}"`),
  );
}

for (const prefix of ["docs/qa/release-readiness-", "docs/qa/release-issue-gates-"]) {
  const extension = prefix.includes("issue-gates") ? ".json" : ".md";
  const oldPath = path.join(root, `${prefix}${previousVersion}${extension}`);
  const targetPath = path.join(root, `${prefix}${nextVersion}${extension}`);
  if (fs.existsSync(oldPath) && !fs.existsSync(targetPath)) fs.renameSync(oldPath, targetPath);
}

console.log(`Synchronized release surfaces from ${previousVersion} to ${nextVersion}.`);
