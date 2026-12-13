import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import {
  assertProfileEvidenceBound,
  createProjectProfile,
  writeProjectProfile,
} from "../src/runtime/project-profile.js";
import { createTestNamespace } from "../src/test-fixtures.js";

test("project profile records observed structure, technologies, unknowns, and a diagram", async () => {
  const root = createTestNamespace("project-profile");
  await fs.mkdir(path.join(root, "src"), { recursive: true });
  await fs.mkdir(path.join(root, "tests"), { recursive: true });
  await fs.writeFile(
    path.join(root, "package.json"),
    JSON.stringify({ name: "fixture", dependencies: { zod: "^3" } }),
  );
  await fs.writeFile(path.join(root, "src", "server.ts"), "export const server = true;\n");
  await fs.writeFile(path.join(root, "tests", "server.test.ts"), "test('server', () => {});\n");
  const profile = await createProjectProfile({ root, depth: "standard" });
  assertProfileEvidenceBound(profile);
  assert.equal(profile.record_type, "project_dna_profile");
  assert.equal(
    profile.loci.technology.inventory.some((item) => item.name === "zod"),
    true,
  );
  assert.equal(profile.loci.structure.byKind.tests, 1);
  assert.match(profile.diagram.mermaid, /flowchart LR/);
  const saved = await writeProjectProfile(profile, root);
  assert.match(saved.jsonPath, /\.ma\/profiles\/current-project/);
  assert.match(await fs.readFile(saved.markdownPath, "utf8"), /Project DNA Profile/);
});

test("project profile describes technology usage and diagrams application boundaries, not dependencies", async () => {
  const root = createTestNamespace("project-profile-architecture");
  await fs.mkdir(path.join(root, "src", "api"), { recursive: true });
  await fs.mkdir(path.join(root, "src", "services"), { recursive: true });
  await fs.mkdir(path.join(root, "src", "repositories"), { recursive: true });
  await fs.writeFile(
    path.join(root, "package.json"),
    JSON.stringify({ name: "bounded-service", dependencies: { zod: "^3", express: "^5" } }),
  );
  await fs.writeFile(
    path.join(root, "src", "api", "orders.ts"),
    'import express from "express"; import { orderSchema } from "../services/orders.js"; export const router = express.Router(); export { orderSchema };\n',
  );
  await fs.writeFile(
    path.join(root, "src", "services", "orders.ts"),
    'import { z } from "zod"; export const orderSchema = z.object({ id: z.string() });\n',
  );
  await fs.writeFile(
    path.join(root, "src", "repositories", "orders.ts"),
    "export const orders = [];\n",
  );

  const profile = await createProjectProfile({ root, depth: "standard" });
  assertProfileEvidenceBound(profile);
  const express = profile.loci.technology.inventory.find((item) => item.name === "express");
  assert.match(express.description, /HTTP server framework/);
  assert.deepEqual(express.usageFiles, ["src/api/orders.ts"]);
  assert.deepEqual(
    profile.applicationArchitecture.nodes.map((node) => node.id),
    ["api", "services", "persistence"],
  );
  assert.match(
    profile.diagram.mermaid,
    /api -->\|production import: src\/api\/orders\.ts imports src\/services\/orders\.ts\| services/,
  );
  assert.doesNotMatch(profile.diagram.mermaid, /express|zod|package|dependencies/i);
  assert.equal(profile.selfCheck.architectureProductionOnly, true);
  assert.equal(profile.selfCheck.architectureEdgesEvidenceBound, true);
  assert.equal(profile.selfCheck.architectureClaimsFailClosed, true);
  assert.equal(profile.applicationArchitecture.edges[0].evidence[0].path, "src/api/orders.ts");
});

test("project profile excludes test and fixture signals and does not mislabel package names", async () => {
  const root = createTestNamespace("project-profile-evidence-boundary");
  await fs.mkdir(path.join(root, "src", "services"), { recursive: true });
  await fs.mkdir(path.join(root, "tests", "fixtures"), { recursive: true });
  await fs.writeFile(
    path.join(root, "package.json"),
    JSON.stringify({
      name: "deepseek-harness",
      dependencies: {
        "@deepseek-ai/dsh-action-cards": "^1",
        "@deepseek-ai/dsh-agent": "^1",
      },
    }),
  );
  await fs.writeFile(
    path.join(root, "src", "services", "runtime.ts"),
    "export const runtime = true;\n",
  );
  await fs.writeFile(
    path.join(root, "tests", "fixtures", "fake.ts"),
    'import "@deepseek-ai/dsh-agent";\n',
  );

  const profile = await createProjectProfile({ root, depth: "standard" });
  assertProfileEvidenceBound(profile);
  const actionCards = profile.loci.technology.inventory.find(
    (item) => item.name === "@deepseek-ai/dsh-action-cards",
  );
  const agent = profile.loci.technology.inventory.find(
    (item) => item.name === "@deepseek-ai/dsh-agent",
  );

  assert.doesNotMatch(actionCards.description, /Model or AI-provider integration/);
  assert.equal(actionCards.usage, "declaration only");
  assert.equal(agent.usage, "imported in tests only");
  assert.match(agent.description, /production usage is not established/);
  assert.equal(
    profile.applicationArchitecture.nodes.every((node) =>
      node.evidence.every((file) => !file.includes("tests") && !file.includes("fixtures")),
    ),
    true,
  );
  assert.equal(profile.applicationArchitecture.edges.length, 0);
  assert.equal(profile.applicationArchitecture.confidence, "INSUFFICIENT");
  assert.match(profile.applicationArchitecture.unknowns.join(" "), /relationship.*verified/i);
  assert.equal(profile.selfCheck.architectureClaimsFailClosed, true);
});

test("project profile emits the complete evidence-bound DNA schema without machine paths", async () => {
  const root = createTestNamespace("project-profile-schema");
  await fs.mkdir(path.join(root, "src"), { recursive: true });
  await fs.writeFile(path.join(root, "package.json"), JSON.stringify({ name: "fixture" }));
  await fs.writeFile(path.join(root, "README.md"), "A small service with a queue and API.\n");
  await fs.writeFile(path.join(root, "src", "server.ts"), "export const queueState = true;\n");
  const profile = await createProjectProfile({ root, depth: "standard" });
  assert.equal(profile.selfCheck.locusCount, 22);
  assert.equal(profile.selfCheck.allLociPresent, true);
  assert.equal(profile.selfCheck.evidenceBound, true);
  assert.equal(profile.selfCheck.machinePathsRedacted, true);
  assert.equal(profile.selfCheck.architectureProductionOnly, true);
  assert.equal(profile.selfCheck.architectureEdgesEvidenceBound, true);
  assert.equal(profile.selfCheck.architectureClaimsFailClosed, true);
  assert.equal(JSON.stringify(profile).includes(root), false);
  assert.equal(profile.loci.testing.confidence, "ABSENT");
  assert.equal(profile.loci.observability.confidence, "ABSENT");
  assert.equal(profile.loci.testing.nextEvidence.length > 0, true);

  const first = await writeProjectProfile(profile, root);
  await fs.writeFile(path.join(root, "src", "server.ts"), "export const changed = true;\n");
  const refreshed = await createProjectProfile({ root, depth: "standard" });
  const second = await writeProjectProfile(refreshed, root);
  assert.notEqual(refreshed.scan.sourceDigest, profile.scan.sourceDigest);
  assert.notEqual(refreshed.fingerprint, profile.fingerprint);
  assert.notEqual(first.jsonPath, second.jsonPath);
  assert.deepEqual(
    (await fs.readdir(path.join(root, ".ma", "profiles", "current-project"))).sort(),
    [
      path.basename(second.jsonPath),
      path.basename(second.markdownPath),
      path.basename(second.diagramPath),
    ].sort(),
  );
});
