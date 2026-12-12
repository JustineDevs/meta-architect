import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { getRepoRoot } from "../paths.js";

const IGNORED = new Set([
  ".git",
  ".ma",
  "node_modules",
  "dist",
  "build",
  ".next",
  ".turbo",
  "coverage",
  ".vercel",
  ".cache",
]);
const execFileAsync = promisify(execFile);
const LOCI = [
  ["L01", "concept"],
  ["L02", "domain_terms"],
  ["L03", "ubiquitous_language"],
  ["L04", "domain_story"],
  ["L05", "bounded_contexts"],
  ["L06", "topology"],
  ["L07", "data_flow"],
  ["L08", "state"],
  ["L09", "data_model"],
  ["L10", "methodology"],
  ["L11", "paradigms"],
  ["L12", "architecture_styles"],
  ["L13", "patterns"],
  ["L14", "cross_cutting_concerns"],
  ["L15", "stack"],
  ["L16", "environment"],
  ["L17", "platform"],
  ["L18", "shipped_artifact"],
  ["L19", "testing"],
  ["L20", "observability"],
  ["L21", "technical_debt"],
  ["L22", "social_layer"],
];
function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function relative(root, file) {
  return path.relative(root, file).split(path.sep).join("/");
}

async function walk(root, current = root, files = []) {
  const entries = await fs.readdir(current, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".") && entry.name !== ".github") continue;
    if (entry.isDirectory() && IGNORED.has(entry.name)) continue;
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) await walk(root, absolute, files);
    else if (entry.isFile()) files.push(relative(root, absolute));
  }
  return files.sort();
}

async function readOptional(root, file) {
  try {
    return await fs.readFile(path.join(root, file), "utf8");
  } catch {
    return null;
  }
}

function classify(file) {
  if (/\.(test|spec)\.[^.]+$|(^|\/)(test|tests|__tests__)\//.test(file)) return "tests";
  if (/^(docs|documentation)\//.test(file) || /(^|\/)(README|CHANGELOG)(\.|$)/i.test(file))
    return "docs";
  if (/^\.github\//.test(file) || /(^|\/)(Dockerfile|Makefile|Procfile)$/.test(file))
    return "delivery";
  if (/\.(json|yaml|yml|toml|ini)$/.test(file)) return "config";
  if (/\.(ts|tsx|js|jsx|mjs|cjs|py|go|rs|java|rb|php|cs|swift|kt)$/.test(file)) return "source";
  return "other";
}

const NON_PRODUCTION_SEGMENTS = new Set([
  "test",
  "tests",
  "__tests__",
  "fixture",
  "fixtures",
  "example",
  "examples",
  "snapshot",
  "snapshots",
  "benchmark",
  "benchmarks",
  "docs",
  "documentation",
  "vendor",
  "vendors",
  "generated",
  "dist",
  "build",
]);

function isProductionSource(file) {
  if (classify(file) !== "source") return false;
  const segments = file.split("/").map((segment) => segment.toLowerCase());
  return (
    !segments.some((segment) => NON_PRODUCTION_SEGMENTS.has(segment)) &&
    !/(^|\/)[^/]+\.(generated|gen)\.(ts|tsx|js|jsx|mjs|cjs|py|go|rs|java)$/.test(file)
  );
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function importsPackage(content, name) {
  const escaped = escapeRegExp(name);
  return new RegExp(
    `(?:from\\s*|import\\s*|require\\s*\\(\\s*)[\\"']${escaped}(?:[\\"']/|[\\"'])`,
  ).test(content);
}

function detectTechnologies(files, packageJson, contents, fileContents = new Map()) {
  const technologies = [];
  const add = (name, evidence, detail = {}) => technologies.push({ name, evidence, ...detail });
  const productionFiles = files.filter(isProductionSource);
  const testFiles = files.filter((file) => classify(file) === "tests");
  if (packageJson) {
    for (const name of Object.keys({
      ...(packageJson.dependencies ?? {}),
      ...(packageJson.devDependencies ?? {}),
    }).sort()) {
      const runtimeImportFiles = productionFiles.filter((file) => {
        const fileContent = fileContents.get(file) ?? "";
        return importsPackage(fileContent, name);
      });
      const testImportFiles = testFiles.filter((file) => {
        const fileContent = fileContents.get(file) ?? "";
        return importsPackage(fileContent, name);
      });
      const importMatches = runtimeImportFiles.length ? runtimeImportFiles : testImportFiles;
      add(name, "package.json", {
        declared: true,
        usage: runtimeImportFiles.length
          ? "imported in production source"
          : testImportFiles.length
            ? "imported in tests only"
            : "declaration only",
        usageScope: runtimeImportFiles.length
          ? "production"
          : testImportFiles.length
            ? "tests"
            : "manifest",
        usageFiles: importMatches.slice(0, 8),
        description: describeTechnology(name, runtimeImportFiles, { testImportFiles }),
      });
    }
  }
  if (files.some((file) => file.endsWith(".ts") || file.endsWith(".tsx")))
    add("TypeScript", "source extensions", {
      usage: "source language",
      description:
        "The application contains TypeScript source files; type-level behavior is inferred from those files, not from the package manifest.",
    });
  if (files.some((file) => file.endsWith(".py")))
    add("Python", "source extensions", {
      usage: "source language",
      description:
        "The application contains Python source files; runtime responsibilities require inspecting its entrypoints and imports.",
    });
  if (files.some((file) => file === "Dockerfile" || file.endsWith("/Dockerfile")))
    add("Docker", "Dockerfile", {
      usage: "deployment packaging",
      description:
        "A Dockerfile packages or runs part of the application; the Dockerfile is the evidence for its build/runtime role.",
    });
  if (contents.includes("next.config"))
    add("Next.js", "Next configuration", {
      usage: "web application framework",
      description:
        "Next.js configuration and source conventions indicate a web application surface; routes and server boundaries are profiled separately.",
    });
  if (contents.includes("fastapi") || contents.includes("FastAPI"))
    add("FastAPI", "source/config text", {
      usage: "web application framework",
      description:
        "FastAPI signals a Python HTTP application surface; routes, dependencies, and persistence are profiled from the Python boundaries.",
    });
  return technologies;
}

function describeTechnology(name, usageFiles, { testImportFiles = [] } = {}) {
  const knownRoles = [
    [/^react$|^react-dom$/, "UI rendering library used to compose client interfaces."],
    [
      /^next$|^next\.js$/,
      "Web application framework that may provide routing, rendering, and server boundaries.",
    ],
    [
      /^(express|fastify|hono|koa)$/,
      "HTTP server framework used to expose request handlers or middleware.",
    ],
    [
      /^(zod|yup|joi|valibot)$/,
      "Schema or input-validation library used to define and check data shapes.",
    ],
    [
      /^(prisma|drizzle|sequelize|typeorm|mongoose)$/,
      "Data-access or ORM library used to map application code to persistence.",
    ],
    [
      /^(postgres|mysql|sqlite|redis|mongodb|pg|mysql2)$/,
      "Persistence or cache client; the actual data flow is established from imports and adapters.",
    ],
    [
      /^(kafka|amqplib|rabbitmq|bull|bullmq)$/,
      "Messaging or job-queue integration; producers and consumers must be traced in the application flow.",
    ],
    [
      /^(openai|anthropic|@anthropic-ai\/sdk|@google\/generative-ai|@deepseek-ai\/deepseek)$/,
      "Model or AI-provider integration; prompts, credentials, and response handling require source-level confirmation.",
    ],
    [
      /^(vitest|jest|mocha|playwright|cypress)$/,
      "Testing tool; test files and invocation paths establish the covered behavior.",
    ],
    [/^(typescript|ts-node|tsx)$/, "TypeScript tooling used to compile or execute typed source."],
  ];
  const normalizedName = name.toLowerCase();
  const match = knownRoles.find(([pattern]) => pattern.test(normalizedName));
  const role =
    match?.[1] ??
    "Declared package; its business or runtime role is not claimed without an import, configuration, or executable evidence.";
  if (usageFiles.length)
    return `${role} Observed in ${usageFiles.length} production source file${usageFiles.length === 1 ? "" : "s"}.`;
  if (testImportFiles.length)
    return `${role} Observed only in ${testImportFiles.length} test file${testImportFiles.length === 1 ? "" : "s"}; production usage is not established.`;
  return `${role} It is declared in the manifest, but no matching import was found in the bounded scan.`;
}

function applicationRole(file) {
  const normalized = file.toLowerCase();
  if (/(^|\/)(api|server|controllers|handlers|endpoints)\//.test(normalized)) return "api";
  if (/(^|\/)(services|use-cases|usecases|application|domain)\//.test(normalized))
    return "services";
  if (
    /(^|\/)(repositories|repository|models|schema|migrations|db|database|storage)\//.test(
      normalized,
    )
  )
    return "persistence";
  if (/(^|\/)(adapters|integrations|clients|providers|connectors)\//.test(normalized))
    return "integrations";
  if (/(^|\/)(workers|jobs|queues|consumers|cron|tasks)\//.test(normalized)) return "workers";
  if (/(^|\/)(auth|identity|permissions|security)\//.test(normalized)) return "auth";
  if (/(^|\/)(components|ui|web|frontend|pages)\//.test(normalized)) return "client";
  return null;
}

function extractRelativeImports(content) {
  return [...content.matchAll(/(?:from\s*|import\s*|require\s*\(\s*)["'](\.[^"']+)["']/g)].map(
    (match) => match[1],
  );
}

function resolveRelativeImport(fromFile, specifier, sourceFiles) {
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  const candidates = [base];
  if (path.posix.extname(base)) {
    candidates.push(base.replace(/\.[^.]+$/, ".ts"), base.replace(/\.[^.]+$/, ".tsx"));
  } else {
    for (const extension of [
      ".ts",
      ".tsx",
      ".js",
      ".jsx",
      ".mjs",
      ".cjs",
      ".py",
      ".go",
      ".rs",
      ".java",
    ])
      candidates.push(`${base}${extension}`);
    for (const extension of [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"])
      candidates.push(path.posix.join(base, `index${extension}`));
  }
  return candidates.find((candidate) => sourceFiles.has(candidate)) ?? null;
}

function inferApplicationArchitecture(files, fileContents) {
  const productionFiles = files.filter(isProductionSource);
  const candidates = [
    ["client", "User-facing application surface"],
    ["api", "HTTP or RPC entrypoint surface"],
    ["services", "Application service and business-rule surface"],
    ["persistence", "Persistence and data-model surface"],
    ["integrations", "External system adapter surface"],
    ["workers", "Asynchronous work surface"],
    ["auth", "Identity and access-control surface"],
  ];
  const nodes = candidates
    .map(([id, label]) => {
      const evidence = productionFiles.filter((file) => applicationRole(file) === id).slice(0, 12);
      return evidence.length ? { id, label, evidence } : null;
    })
    .filter(Boolean);
  const applicationRoots = new Map();
  for (const file of productionFiles) {
    const match = file.match(/^apps\/([^/]+)\//);
    if (match) {
      applicationRoots.set(match[1], [...(applicationRoots.get(match[1]) ?? []), file]);
    }
  }
  for (const [name, evidence] of applicationRoots) {
    nodes.push({
      id: `app_${name.replace(/[^a-zA-Z0-9_]/g, "_")}`,
      label: `Application: ${name}`,
      evidence: evidence.slice(0, 12),
    });
  }
  const sourceSet = new Set(productionFiles);
  const nodeIds = new Set(nodes.map((node) => node.id));
  const rootId = (file) => {
    const match = file.match(/^apps\/([^/]+)\//);
    return match ? `app_${match[1].replace(/[^a-zA-Z0-9_]/g, "_")}` : null;
  };
  const boundaryId = (file) => rootId(file) ?? applicationRole(file);
  const edges = [];
  const seenEdges = new Set();
  const link = (from, to, importer, imported) => {
    if (!from || !to || from === to || !nodeIds.has(from) || !nodeIds.has(to)) return;
    const key = `${from}->${to}:${importer}:${imported}`;
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    edges.push({
      from,
      to,
      reason: `production import: ${importer} imports ${imported}`,
      confidence: "VERIFIED",
      evidence: [{ path: importer, detail: `relative import resolves to ${imported}` }],
    });
  };
  for (const importer of productionFiles) {
    const importerBoundary = boundaryId(importer);
    if (!importerBoundary) continue;
    for (const specifier of extractRelativeImports(fileContents.get(importer) ?? "")) {
      const imported = resolveRelativeImport(importer, specifier, sourceSet);
      const importedBoundary = imported ? boundaryId(imported) : null;
      if (imported && importedBoundary)
        link(importerBoundary, importedBoundary, importer, imported);
    }
  }
  const evidence = [
    ...new Set([
      ...nodes.flatMap((node) => node.evidence),
      ...edges.flatMap((edge) => edge.evidence.map((item) => item.path)),
    ]),
  ].slice(0, 60);
  const unknowns = [];
  if (nodes.length < 2) unknowns.push("No distinct production application boundaries were found.");
  if (!edges.length)
    unknowns.push(
      "No cross-boundary production import relationship was verified; relationships are not drawn.",
    );
  return {
    kind: "application-boundaries",
    description:
      "Production application boundaries are shown only when source files establish them; Mermaid relationships require a resolvable relative import and carry file evidence. Package names, tests, fixtures, documentation, and generic folder assumptions are excluded.",
    nodes,
    edges,
    evidence,
    confidence: edges.length ? "VERIFIED" : "INSUFFICIENT",
    unknowns,
    contentSignals: [
      "production source files",
      edges.length ? "resolvable relative imports" : null,
    ].filter(Boolean),
  };
}

function renderDiagram(profile) {
  const architecture = profile.applicationArchitecture;
  if (!architecture.nodes.length) {
    return [
      "flowchart LR",
      '  unknown["Application boundaries not established"]',
      '  evidence["Inspect entrypoints, routes, services, adapters, and data stores"]',
      "  unknown -. evidence needed .-> evidence",
    ].join("\n");
  }
  const nodes = architecture.nodes.map(
    (node) => `  ${node.id}["${node.label.replace(/"/g, "'")}"]`,
  );
  const edges = architecture.edges.map((edge) => `  ${edge.from} -->|${edge.reason}| ${edge.to}`);
  return ["flowchart LR", ...nodes, ...edges].join("\n");
}

function renderMarkdown(profile) {
  return [
    "# Project DNA Profile",
    "",
    `Subject: ${profile.subject}`,
    `Depth: ${profile.depth}`,
    `Fingerprint: ${profile.fingerprint}`,
    "",
    "## Evidence boundary",
    "",
    "This is a read-only observation of the profiled tree. It is not a security certification, architecture approval, or proof that undocumented behavior is safe.",
    "",
    "## Summary",
    "",
    profile.summary,
    "",
    "## Structure",
    "",
    `- Files observed: ${profile.loci.structure.fileCount}`,
    `- Source files: ${profile.loci.structure.byKind.source ?? 0}`,
    `- Tests: ${profile.loci.structure.byKind.tests ?? 0}`,
    `- Documentation files: ${profile.loci.structure.byKind.docs ?? 0}`,
    `- Delivery/configuration files: ${(profile.loci.structure.byKind.delivery ?? 0) + (profile.loci.structure.byKind.config ?? 0)}`,
    "",
    "## Technologies",
    "",
    ...(profile.loci.technology.inventory.length
      ? profile.loci.technology.inventory.map(
          (item) =>
            `- **${item.name}** — ${item.description} Evidence: ${item.evidence}.` +
            (item.usageFiles?.length ? ` Usage files: ${item.usageFiles.join(", ")}.` : ""),
        )
      : ["No technology inventory was confidently observed."]),
    "",
    "## Application architecture",
    "",
    profile.applicationArchitecture.description,
    "",
    `- Confidence: ${profile.applicationArchitecture.confidence}`,
    `- Boundaries: ${profile.applicationArchitecture.nodes.map((node) => node.label).join(", ") || "none established"}`,
    `- Relationships: ${profile.applicationArchitecture.edges.length}`,
    `- Evidence: ${profile.applicationArchitecture.evidence.join(", ") || "none"}`,
    ...(profile.applicationArchitecture.edges.length
      ? profile.applicationArchitecture.edges.map(
          (edge) =>
            `- Relationship: ${edge.from} -> ${edge.to}; ${edge.reason}; evidence: ${edge.evidence.map((item) => item.path).join(", ")}`,
        )
      : [
          "- No architecture relationship is asserted because no cross-boundary production import was verified.",
        ]),
    ...(profile.applicationArchitecture.unknowns.length
      ? profile.applicationArchitecture.unknowns.map((item) => `- Unknown: ${item}`)
      : []),
    "",
    "## Unknowns",
    "",
    ...profile.unknowns.map((item) => `- ${item}`),
    "",
    "## Loci",
    "",
    ...LOCI.flatMap(([id, name]) => {
      const locus = profile.loci[name];
      return [
        `### ${id}: ${name}`,
        "",
        `- Confidence: ${locus.confidence}`,
        `- Description: ${locus.description ?? "Evidence-bound observation; no stronger interpretation is claimed."}`,
        `- Value: ${typeof locus.value === "string" ? locus.value : JSON.stringify(locus.value)}`,
        `- Evidence: ${locus.evidence.map((item) => item.path).join(", ") || "none"}`,
        `- Unknowns: ${locus.unknowns.join("; ") || "none"}`,
        "",
      ];
    }),
    "## Diagram",
    "",
    "```mermaid",
    profile.diagram.mermaid,
    "```",
    "",
  ].join("\n");
}

function locus({
  value,
  description = "Evidence-bound observation; no stronger interpretation is claimed.",
  confidence,
  evidence = [],
  conflicts = [],
  unknowns = [],
  nextEvidence = [],
}) {
  return { value, description, confidence, evidence, conflicts, unknowns, nextEvidence };
}

function evidence(pathname, detail) {
  return { path: pathname, detail };
}

function createLoci({ files, technologies, packageJson, contents, components }) {
  const has = (pattern) => files.some((file) => pattern.test(file));
  const docs = files.filter((file) => classify(file) === "docs");
  const source = files.filter((file) => classify(file) === "source");
  const tests = files.filter((file) => classify(file) === "tests");
  const ci = files.filter((file) => file.startsWith(".github/"));
  const config = files.filter((file) => classify(file) === "config");
  const absent = (detail, next = []) =>
    locus({
      value: "No matching evidence observed",
      confidence: "ABSENT",
      evidence: [evidence("<profile-scan>", detail)],
      nextEvidence: next,
    });
  const unknown = (detail, next = []) =>
    locus({
      value: "Insufficient evidence",
      description: detail,
      confidence: "UNKNOWN",
      evidence: [evidence("<profile-scan>", detail)],
      unknowns: [detail],
      nextEvidence: next,
    });
  const firstDocs = docs.slice(0, 5).map((file) => evidence(file, "documentation surface"));
  const firstSource = source.slice(0, 5).map((file) => evidence(file, "source surface"));
  const firstTests = tests.slice(0, 5).map((file) => evidence(file, "test surface"));
  return {
    concept: firstDocs.length
      ? locus({
          value: "Project purpose is documented",
          description:
            "Documentation provides the observable product or repository purpose; this does not prove that the implementation still matches it.",
          confidence: "INFERRED",
          evidence: firstDocs,
        })
      : unknown("No documentation was available to establish the project concept.", [
          "README or product brief",
        ]),
    domain_terms: firstDocs.length
      ? locus({
          value: "Terms are present in documentation",
          description:
            "Documentation contains domain vocabulary that can anchor later architecture and requirement decisions.",
          confidence: "INFERRED",
          evidence: firstDocs,
        })
      : unknown("No domain vocabulary source was available.", ["domain glossary or requirements"]),
    ubiquitous_language: packageJson?.name
      ? locus({
          value: packageJson.name,
          description:
            "The package manifest supplies the repository's declared identity; product identity may require additional documentation.",
          confidence: "VERIFIED",
          evidence: [evidence("package.json", "package name")],
        })
      : unknown("No package identity was observed.", ["package manifest"]),
    domain_story: firstDocs.length
      ? locus({
          value: "Narrative evidence exists in project documentation",
          description:
            "The documentation contains a narrative about the system; behavior must still be traced to executable boundaries.",
          confidence: "INFERRED",
          evidence: firstDocs,
        })
      : unknown("No domain story was available.", ["requirements or product documentation"]),
    bounded_contexts: components.length
      ? locus({
          value: components,
          description:
            "Top-level source areas are candidate bounded contexts, not confirmed domain boundaries.",
          confidence: "INFERRED",
          evidence: firstSource,
        })
      : unknown("No component boundaries could be inferred.", [
          "source entrypoints and module map",
        ]),
    topology: components.length
      ? locus({
          value: { components, relationships: Math.max(0, components.length - 1) },
          description:
            "The repository exposes top-level source areas. The application diagram below uses runtime boundary heuristics instead of this directory inventory.",
          confidence: "INFERRED",
          evidence: firstSource,
        })
      : unknown("No topology evidence was available.", [
          "imports, services, or deployment manifests",
        ]),
    data_flow: /database|sql|postgres|mysql|redis|queue|kafka|event/i.test(contents)
      ? locus({
          value: "Data or message flow signals observed",
          description:
            "Source or configuration contains persistence or messaging signals; exact producers, consumers, and failure behavior require boundary tracing.",
          confidence: "INFERRED",
          evidence: firstSource.concat(
            config.slice(0, 3).map((file) => evidence(file, "configuration signal")),
          ),
        })
      : unknown("No data-flow mechanism was confidently observed.", [
          "schemas, persistence adapters, or message contracts",
        ]),
    state: /state|status|transition|workflow|queue/i.test(contents)
      ? locus({
          value: "State-management vocabulary or implementation observed",
          description:
            "State or workflow terminology appears in the bounded scan; this is not proof of a complete state machine.",
          confidence: "INFERRED",
          evidence: firstSource,
        })
      : absent("No state-management signal was found.", [
          "state machine, workflow, or persistence code",
        ]),
    data_model: /schema|model|migration|prisma|drizzle|sql/i.test(contents)
      ? locus({
          value: "Data model signals observed",
          description:
            "Schema, model, migration, or persistence signals were found; fields and invariants remain evidence-bound to their defining files.",
          confidence: "INFERRED",
          evidence: firstSource.concat(
            config.slice(0, 3).map((file) => evidence(file, "model/config signal")),
          ),
        })
      : absent("No schema or data-model artifact was found.", [
          "schema, migration, or model definition",
        ]),
    methodology:
      has(/(^|\/)(CONTRIBUTING|CONTRIBUTORS|AGENTS)\.md$/i) || ci.length
        ? locus({
            value: "Repository workflow is documented or automated",
            description:
              "Contribution guidance or CI automation provides evidence about how changes are validated and delivered.",
            confidence: "VERIFIED",
            evidence: ci
              .slice(0, 3)
              .map((file) => evidence(file, "automation"))
              .concat(
                docs
                  .filter((file) => /contribut|agent/i.test(file))
                  .slice(0, 2)
                  .map((file) => evidence(file, "workflow documentation")),
              ),
          })
        : unknown("No explicit engineering methodology evidence was found.", [
            "contribution guide or CI workflow",
          ]),
    paradigms: /class |functional|async|immutable|event-driven|domain-driven/i.test(contents)
      ? locus({
          value: "Paradigm signals observed in source",
          description:
            "Source vocabulary suggests one or more programming paradigms; the profile does not label the whole system with a paradigm from keywords alone.",
          confidence: "INFERRED",
          evidence: firstSource,
        })
      : unknown("Paradigm cannot be determined from the bounded scan.", [
          "representative source modules",
        ]),
    architecture_styles:
      /layered|hexagonal|clean architecture|microservice|monolith|event-driven/i.test(contents)
        ? locus({
            value: "Architecture-style vocabulary or structure observed",
            description:
              "Documentation or source contains architecture-style signals; the selected style must be confirmed against actual boundaries and runtime flows.",
            confidence: "INFERRED",
            evidence: firstDocs.concat(firstSource),
          })
        : unknown("No architecture style is explicitly supported by evidence.", [
            "architecture decision or boundary map",
          ]),
    patterns:
      components.length > 1
        ? locus({
            value: "Repeated top-level module structure",
            description:
              "Repeated source organization may indicate a pattern, but repetition alone is not proof of an intentional design pattern.",
            confidence: "INFERRED",
            evidence: firstSource,
          })
        : unknown("Not enough repeated structure to claim a pattern.", [
            "additional source modules",
          ]),
    cross_cutting_concerns: /auth|logging|telemetry|metrics|trace|error|config/i.test(contents)
      ? locus({
          value: "Cross-cutting concern signals observed",
          description:
            "Authentication, logging, telemetry, errors, or configuration appear in the bounded scan and should be traced across application boundaries.",
          confidence: "INFERRED",
          evidence: firstSource.concat(
            config.slice(0, 3).map((file) => evidence(file, "configuration")),
          ),
        })
      : unknown("No cross-cutting concern was confidently observed.", [
          "auth, logging, error, and configuration boundaries",
        ]),
    stack: technologies.length
      ? locus({
          value: technologies,
          description:
            "These technologies are declared or detected from source. Each item includes observed usage when imports were found; declaration alone is not evidence of runtime use.",
          confidence: "VERIFIED",
          evidence: technologies.map((item) => evidence(item.evidence, item.name)),
        })
      : unknown("No technology manifest or source signal was available.", [
          "package manifest or lockfile",
        ]),
    environment: config.length
      ? locus({
          value: config.slice(0, 20),
          description:
            "Configuration files establish environment and integration surfaces, but values and deployment behavior may be environment-specific.",
          confidence: "VERIFIED",
          evidence: config.slice(0, 5).map((file) => evidence(file, "configuration file")),
        })
      : absent("No environment/configuration files were observed.", [
          "deployment or environment configuration",
        ]),
    platform:
      ci.length || has(/Dockerfile|vercel|fly|railway|kubernetes|terraform/i)
        ? locus({
            value: [
              ...ci,
              ...files.filter((file) =>
                /Dockerfile|vercel|fly|railway|kubernetes|terraform/i.test(file),
              ),
            ].slice(0, 20),
            description:
              "CI, container, or hosting files provide deployment signals; a live deployment is not inferred without a receipt.",
            confidence: "INFERRED",
            evidence: ci.slice(0, 3).map((file) => evidence(file, "platform/delivery signal")),
          })
        : unknown("Deployment platform is not established by the scan.", [
            "deployment manifest or hosting receipt",
          ]),
    shipped_artifact:
      /dist|build|package|release|docker/i.test(contents) || packageJson?.bin
        ? locus({
            value: "Build/package artifact surface observed",
            description:
              "Build or packaging evidence indicates how the project may become a shipped artifact; it does not prove publication or deployment succeeded.",
            confidence: "INFERRED",
            evidence: firstDocs.concat(
              config.slice(0, 3).map((file) => evidence(file, "artifact configuration")),
            ),
          })
        : unknown("No shipped artifact contract was established.", [
            "package metadata, build output, or release manifest",
          ]),
    testing: tests.length
      ? locus({
          value: { testFiles: tests.length },
          description:
            "Test files were observed in the profiled tree; coverage and passing status require running the test contract.",
          confidence: "VERIFIED",
          evidence: firstTests,
        })
      : absent("No test files were observed.", ["unit, integration, or end-to-end tests"]),
    observability: /telemetry|metrics|tracing|opentelemetry|prometheus|sentry|logging/i.test(
      contents,
    )
      ? locus({
          value: "Observability signals observed",
          description:
            "Logging, metrics, tracing, or monitoring signals appear in source/configuration; production signal quality is not established by static inspection.",
          confidence: "INFERRED",
          evidence: firstSource,
        })
      : absent("No observability implementation was confidently observed.", [
          "metrics, logs, traces, or monitoring configuration",
        ]),
    technical_debt: /TODO|FIXME|HACK|deprecated|workaround/i.test(contents)
      ? locus({
          value: "Debt markers observed; scope requires review",
          description:
            "Debt markers such as TODO, FIXME, HACK, or deprecated references were found and need scoped review.",
          confidence: "INFERRED",
          evidence: firstSource.concat(firstDocs),
        })
      : unknown("Debt cannot be assessed conclusively from this bounded scan.", [
          "deep history and issue review",
        ]),
    social_layer: docs.some((file) => /contribut|code.of.conduct|security/i.test(file))
      ? locus({
          value: "Repository participation policies are present",
          description:
            "Contribution, security, or conduct documents describe how people participate in and govern the repository.",
          confidence: "VERIFIED",
          evidence: docs
            .filter((file) => /contribut|code.of.conduct|security/i.test(file))
            .slice(0, 5)
            .map((file) => evidence(file, "repository policy")),
        })
      : unknown("Repository behavior does not expose enough social/process evidence.", [
          "contribution and governance documents",
        ]),
  };
}

export async function createProjectProfile({
  root = getRepoRoot(),
  depth = "standard",
  subject = "current-project",
} = {}) {
  if (!["fast", "standard", "deep"].includes(depth))
    throw new Error("Profile depth must be fast, standard, or deep");
  const files = await walk(root);
  const packageText = await readOptional(root, "package.json");
  let packageJson = null;
  try {
    packageJson = packageText ? JSON.parse(packageText) : null;
  } catch {
    packageJson = null;
  }
  const sampled = depth === "fast" ? files.slice(0, 200) : files;
  const contentFiles = sampled
    .filter((file) => /\.(json|md|ts|tsx|js|mjs|py|go|rs|toml|yaml|yml)$/.test(file))
    .slice(0, depth === "deep" ? 1200 : 300);
  const inspectedSourceFiles = sampled.filter((file) => classify(file) === "source");
  const filesToRead = [...new Set([...contentFiles, ...inspectedSourceFiles])];
  const fileContents = new Map(
    await Promise.all(
      filesToRead.map(async (file) => [file, (await readOptional(root, file)) ?? ""]),
    ),
  );
  const contents = contentFiles.map((file) => fileContents.get(file) ?? "").join("\n");
  const byKind = {};
  for (const file of sampled) byKind[classify(file)] = (byKind[classify(file)] ?? 0) + 1;
  const technologies = detectTechnologies(sampled, packageJson, contents, fileContents);
  const applicationArchitecture = inferApplicationArchitecture(sampled, fileContents);
  const components = [
    ...new Set(
      sampled
        .filter((file) => /\.(ts|tsx|js|jsx|py|go|rs|java)$/.test(file))
        .map((file) => file.split("/")[0])
        .filter(Boolean),
    ),
  ].slice(0, 12);
  const unknowns = [];
  if (!packageJson)
    unknowns.push(
      "No package.json was observed; dependency provenance requires language-specific inspection.",
    );
  if ((byKind.tests ?? 0) === 0)
    unknowns.push("No test files were observed in the profiled scope.");
  if ((byKind.delivery ?? 0) === 0)
    unknowns.push("No CI/deployment entrypoint was observed in the profiled scope.");
  if (components.length === 0)
    unknowns.push("No source component boundary was confidently inferred.");
  const body = JSON.stringify({
    subject,
    depth,
    files: sampled,
    sourceDigest: sha256(
      inspectedSourceFiles
        .slice()
        .sort()
        .map((file) => `${file}\0${fileContents.get(file) ?? ""}`)
        .join("\n"),
    ),
    technologies,
    components,
    unknowns,
  });
  const profile = {
    schemaVersion: "1.2.0",
    record_type: "project_dna_profile",
    subject,
    root: "<profiled-tree>",
    depth,
    generatedAt: new Date().toISOString(),
    fingerprint: sha256(body),
    scan: {
      sourceDigest: sha256(
        inspectedSourceFiles
          .slice()
          .sort()
          .map((file) => `${file}\0${fileContents.get(file) ?? ""}`)
          .join("\n"),
      ),
      productionSourceFiles: inspectedSourceFiles.filter(isProductionSource).length,
      evidencePolicy:
        "production-source-only architecture; import-backed relationships; fail-closed unknowns",
    },
    summary: `Observed ${sampled.length} files across ${Object.keys(byKind).length} file categories; identified ${applicationArchitecture.nodes.length} application boundaries and ${technologies.length} declared or detected technology signals.`,
    loci: {
      structure: { fileCount: sampled.length, files: sampled, byKind, components },
      technology: {
        inventory: technologies,
        packageName: packageJson?.name ?? null,
        packageVersion: packageJson?.version ?? null,
      },
      delivery: { ciFiles: sampled.filter((file) => file.startsWith(".github/")).slice(0, 30) },
      documentation: { files: sampled.filter((file) => classify(file) === "docs").slice(0, 30) },
    },
    applicationArchitecture,
    unknowns,
  };
  profile.loci = {
    ...profile.loci,
    ...createLoci({ files: sampled, byKind, technologies, packageJson, contents, components }),
  };
  profile.chromosomes = {
    identity: LOCI.slice(0, 4).map(([id]) => id),
    domain_structure: LOCI.slice(4, 9).map(([id]) => id),
    engineering_approach: LOCI.slice(9, 14).map(([id]) => id),
    realization: LOCI.slice(14, 18).map(([id]) => id),
    quality_and_operations: LOCI.slice(18, 21).map(([id]) => id),
    social_layer: ["L22"],
  };
  profile.selfCheck = {
    locusCount: LOCI.length,
    allLociPresent: LOCI.every(([, name]) => profile.loci[name]),
    evidenceBound: LOCI.every(([, name]) => profile.loci[name].evidence.length > 0),
    machinePathsRedacted: !JSON.stringify(profile).includes(path.resolve(root)),
    architectureProductionOnly: profile.applicationArchitecture.nodes.every((node) =>
      node.evidence.every(isProductionSource),
    ),
    architectureEdgesEvidenceBound: profile.applicationArchitecture.edges.every(
      (edge) => edge.confidence === "VERIFIED" && edge.evidence?.length > 0,
    ),
    architectureClaimsFailClosed:
      profile.applicationArchitecture.edges.every(
        (edge) => edge.confidence === "VERIFIED" && edge.evidence?.length > 0,
      ) &&
      (profile.applicationArchitecture.edges.length > 0 ||
        profile.applicationArchitecture.unknowns.some((item) =>
          /relationship.*verified|relationships.*drawn/i.test(item),
        )),
  };
  profile.diagram = {
    format: "mermaid",
    subject: "application architecture",
    excludes: ["package dependency graph", "top-level directory chain"],
    mermaid: renderDiagram(profile),
  };
  return profile;
}

export function assertProfileEvidenceBound(profile) {
  const checks = [
    "allLociPresent",
    "evidenceBound",
    "machinePathsRedacted",
    "architectureProductionOnly",
    "architectureEdgesEvidenceBound",
    "architectureClaimsFailClosed",
  ];
  const failed = checks.filter((check) => profile.selfCheck?.[check] !== true);
  if (failed.length)
    throw new Error(`Project profile failed evidence assurance: ${failed.join(", ")}`);
  return profile;
}

export async function writeProjectProfile(profile, root = getRepoRoot()) {
  const directory = path.join(root, ".ma", "profiles", profile.subject);
  await fs.mkdir(directory, { recursive: true });
  const jsonPath = path.join(directory, `${profile.fingerprint}.json`);
  const markdownPath = path.join(directory, `${profile.fingerprint}.md`);
  const diagramPath = path.join(directory, `${profile.fingerprint}.mmd`);
  await fs.writeFile(jsonPath, `${JSON.stringify(profile, null, 2)}\n`, { mode: 0o600 });
  await fs.writeFile(markdownPath, `${renderMarkdown(profile)}\n`, { mode: 0o600 });
  await fs.writeFile(diagramPath, `${profile.diagram.mermaid}\n`, { mode: 0o600 });
  const entries = await fs.readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const candidate = path.join(directory, entry.name);
    if (![jsonPath, markdownPath, diagramPath].includes(candidate)) await fs.unlink(candidate);
  }
  return { jsonPath, markdownPath, diagramPath, profile };
}

export async function createProjectProfileFromUrl({
  url,
  depth = "standard",
  outputRoot = getRepoRoot(),
} = {}) {
  const match =
    /^(https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)(?:\/tree\/([^/?#]+))?\/?$/.exec(
      url ?? "",
    );
  if (!match) {
    throw new Error("Profile URL must be a public HTTPS GitHub repository URL");
  }
  const repositoryUrl = match[1].endsWith(".git") ? match[1] : `${match[1]}.git`;
  const ref = match[2] ?? null;
  const temporaryRoot = await fs.mkdtemp(path.join(os.tmpdir(), "ma-profile-"));
  try {
    const cloneArgs = ["clone", "--depth", "1"];
    if (ref) cloneArgs.push("--branch", ref);
    cloneArgs.push("--", repositoryUrl, temporaryRoot);
    await execFileAsync("git", cloneArgs, {
      maxBuffer: 2 * 1024 * 1024,
    });
    const { stdout } = await execFileAsync("git", ["rev-parse", "HEAD"], { cwd: temporaryRoot });
    const subject = path.basename(url.replace(/\/$/, "").replace(/\.git$/, ""));
    const profile = await createProjectProfile({ root: temporaryRoot, depth, subject });
    profile.source = { type: "github", url, repository: repositoryUrl, ref, commit: stdout.trim() };
    return await writeProjectProfile(profile, outputRoot);
  } finally {
    await fs.rm(temporaryRoot, { recursive: true, force: true });
  }
}

async function readProfileOrCreate(subject, outputRoot = getRepoRoot()) {
  if (subject?.endsWith(".json")) {
    return JSON.parse(await fs.readFile(subject, "utf8"));
  }
  const root = subject ? path.resolve(subject) : getRepoRoot();
  return createProjectProfile({
    root,
    depth: "standard",
    subject: root === getRepoRoot() ? "current-project" : path.basename(root),
    outputRoot,
  });
}

export async function diffProjectProfiles(leftSubject, rightSubject, outputRoot = getRepoRoot()) {
  const [left, right] = await Promise.all([
    readProfileOrCreate(leftSubject, outputRoot),
    readProfileOrCreate(rightSubject, outputRoot),
  ]);
  const changes = [];
  for (const [, name] of LOCI) {
    const before = JSON.stringify(left.loci?.[name] ?? null);
    const after = JSON.stringify(right.loci?.[name] ?? null);
    if (before !== after)
      changes.push({
        locus: name,
        before: left.loci?.[name] ?? null,
        after: right.loci?.[name] ?? null,
      });
  }
  return {
    schemaVersion: "1.0.0",
    record_type: "project_dna_diff",
    leftFingerprint: left.fingerprint,
    rightFingerprint: right.fingerprint,
    changedLoci: changes,
    addedTechnologies: (right.loci?.technology?.inventory ?? []).filter(
      (item) =>
        !(left.loci?.technology?.inventory ?? []).some((before) => before.name === item.name),
    ),
    removedTechnologies: (left.loci?.technology?.inventory ?? []).filter(
      (item) =>
        !(right.loci?.technology?.inventory ?? []).some((after) => after.name === item.name),
    ),
  };
}

export async function explainProjectProfile(root, target) {
  const profile = await readProfileOrCreate(root);
  const matches = [];
  const callers = [];
  const sourceRoot = root ? path.resolve(root) : getRepoRoot();
  if (target && !String(target).includes("/") && !String(target).includes(".")) {
    for (const file of profile.loci?.structure?.files ?? []) {
      const content = await readOptional(sourceRoot, file);
      if (content?.includes(target)) callers.push({ path: file, kind: classify(file) });
    }
  }
  for (const [, name] of LOCI) {
    const current = profile.loci?.[name];
    if (!current) continue;
    const haystack = JSON.stringify(current).toLowerCase();
    if (!target || haystack.includes(String(target).toLowerCase())) {
      matches.push({ locus: name, ...current });
    }
  }
  return {
    record_type: "project_dna_reverse_trace",
    target,
    fingerprint: profile.fingerprint,
    matches,
    callers,
  };
}

export async function detectProjectDrift(root = getRepoRoot()) {
  const profile = await createProjectProfile({ root, depth: "standard" });
  const findings = [];
  for (const file of profile.loci.documentation.files) {
    const content = await readOptional(root, file);
    for (const referencedPath of content?.matchAll(
      /`((?:src|app|lib|packages|bin)\/[A-Za-z0-9_./-]+)`/g,
    ) ?? []) {
      try {
        await fs.access(path.join(root, referencedPath[1]));
      } catch {
        findings.push({
          severity: "medium",
          kind: "documented-path-missing",
          path: file,
          reference: referencedPath[1],
          smallestNextStep: "Confirm whether the documentation or implementation owns the change.",
        });
      }
    }
  }
  const architecture = await fs
    .readFile(path.join(root, ".ma", "specs", "architecture.md"), "utf8")
    .catch(() => null);
  if (architecture) {
    for (const component of architecture.matchAll(/\|\s*[^|]+\s*\|\s*`([^`]+)`\s*\|/g)) {
      try {
        await fs.access(path.join(root, component[1]));
      } catch {
        findings.push({
          severity: "high",
          kind: "approved-boundary-missing",
          path: "<profiled-tree>/.ma/specs/architecture.md",
          reference: component[1],
          smallestNextStep:
            "Regenerate the design from current source evidence before implementation.",
        });
      }
    }
  }
  return {
    record_type: "project_dna_drift_radar",
    fingerprint: profile.fingerprint,
    findings,
    status: findings.length ? "DRIFT" : "NO_DRIFT",
  };
}

export async function rehearseProjectProfile(root, scenario) {
  const profile = await readProfileOrCreate(root);
  const text = String(scenario ?? "").toLowerCase();
  const relevant = [
    "topology",
    "data_flow",
    "state",
    "cross_cutting_concerns",
    "testing",
    "observability",
  ].filter(
    (name) =>
      text.includes(name.replaceAll("_", " ")) ||
      /unavailable|failure|timeout|outage|失敗/.test(text) ||
      name === "state",
  );
  const controls = relevant.flatMap((name) => {
    const current = profile.loci?.[name];
    return current?.confidence === "UNKNOWN" || current?.confidence === "ABSENT"
      ? []
      : [{ locus: name, evidence: current.evidence }];
  });
  const missingControls = relevant.filter((name) => {
    const current = profile.loci?.[name];
    return !current || ["UNKNOWN", "ABSENT"].includes(current.confidence);
  });
  return {
    record_type: "project_dna_survival_rehearsal",
    scenario,
    fingerprint: profile.fingerprint,
    relevantLoci: relevant,
    observedControls: controls,
    missingControls,
    conclusion: missingControls.length
      ? "Evidence is incomplete; this rehearsal cannot claim the scenario is handled."
      : "Relevant evidence was observed; runtime behavior still requires an executable case study.",
  };
}

export { LOCI };
