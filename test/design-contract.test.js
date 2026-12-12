import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { computeImplementationFingerprint } from "../src/runtime/case-study.js";
import { validateDesignArtifacts } from "../src/runtime/design-contract.js";
import { createTestNamespace } from "../src/test-fixtures.js";

test("design contract distinguishes complete HLD/LLD from scaffolds", async () => {
  const root = createTestNamespace("design-contract");
  await fs.mkdir(path.join(root, ".ma", "specs"), { recursive: true });
  await fs.writeFile(
    path.join(root, ".ma", "specs", "architecture.md"),
    "## Problem Statement\n## Blueprint Summary\n## Architecture Style Review\n",
  );
  await fs.writeFile(
    path.join(root, ".ma", "specs", "low-level-design.md"),
    "## Component ownership\n## Interfaces and errors\n## State and invariants\n## Failure and recovery\n## Test mapping\n",
  );
  const result = await validateDesignArtifacts(root);
  assert.equal(result.valid, true);
});

test("design contract rejects generated artifacts without a fingerprint", async () => {
  const root = createTestNamespace("design-contract-missing-fingerprint");
  await fs.mkdir(path.join(root, ".ma", "specs"), { recursive: true });
  await fs.writeFile(
    path.join(root, ".ma", "specs", "architecture.md"),
    "## Contract status\n## Problem Statement\n## Blueprint Summary\n## Architecture Style Review\n",
  );
  await fs.writeFile(
    path.join(root, ".ma", "specs", "low-level-design.md"),
    "## Contract status\n## Component ownership\n## Interfaces and errors\n## State and invariants\n## Failure and recovery\n## Test mapping\n",
  );
  const result = await validateDesignArtifacts(root);
  assert.equal(result.valid, false);
  assert.ok(
    result.errors.some((error) => error.includes("architecture design fingerprint is missing")),
  );
  assert.ok(result.errors.some((error) => error.includes("lld design fingerprint is missing")));
});

test("design contract rejects thin generated artifacts instead of trusting headings", async () => {
  const root = createTestNamespace("design-contract-thin");
  await fs.mkdir(path.join(root, ".ma", "specs"), { recursive: true });
  await fs.writeFile(
    path.join(root, ".ma", "specs", "architecture.md"),
    [
      "## Contract status",
      "PROPOSAL",
      "Design fingerprint: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      "## Problem Statement",
      "No problem captured.",
      "## Blueprint Summary",
      "A real bounded summary.",
      "## Workload Assumptions",
      "| Metric | Range | Unit |",
      "| --- | --- | --- |",
      "| requests | 1-10 | per second |",
      "## Architecture Style Review",
      "layered; selected because the current boundary is a single process",
      "## Rejected Alternatives",
      "microservices; rejected because no independent deployment boundary exists",
      "## Intended Outcome",
      "A verifiable implementation slice.",
    ].join("\n"),
  );
  await fs.writeFile(
    path.join(root, ".ma", "specs", "low-level-design.md"),
    [
      "## Contract status",
      "PROPOSAL",
      "Design fingerprint: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      "## Component ownership",
      "No application boundary established.",
      "## Technology bindings",
      "Node.js; production usage not established.",
      "## Interfaces and errors",
      "| Interface | Input | Output | Failure behavior |",
      "| --- | --- | --- | --- |",
      "| command | argv | result | reject invalid input |",
      "## State and invariants",
      "The request has one terminal state.",
      "## Primary sequence",
      "```mermaid\nsequenceDiagram\n  User->>CLI: run\n```",
      "## Failure and recovery",
      "Preserve state on failure and retry only with an idempotency key.",
      "## Test mapping",
      "| Requirement | Verification |",
      "| --- | --- |",
      "| command validation | command test |",
    ].join("\n"),
  );
  const result = await validateDesignArtifacts(root);
  assert.equal(result.valid, false);
  assert.ok(
    result.errors.some((error) => error.includes("architecture section ## Problem Statement")),
  );
  assert.ok(result.errors.some((error) => error.includes("lld section ## Component ownership")));
});

test("implementation fingerprints work for unpacked non-Git projects", async () => {
  const root = createTestNamespace("design-contract-non-git");
  await fs.mkdir(path.join(root, "src"), { recursive: true });
  await fs.writeFile(path.join(root, "package.json"), "{}\n");
  await fs.writeFile(path.join(root, "src", "entry.js"), "export const ready = true;\n");
  const first = await computeImplementationFingerprint(root);
  await fs.writeFile(path.join(root, "src", "entry.js"), "export const ready = false;\n");
  const second = await computeImplementationFingerprint(root);
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.match(second, /^[a-f0-9]{64}$/);
  assert.notEqual(first, second);
});
