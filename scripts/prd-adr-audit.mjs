import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = path.resolve(new URL("..", import.meta.url).pathname);
const matrixPath = path.join(root, "docs", "qa", "prd-adr-implementation-matrix.json");
const matrix = JSON.parse(await fs.readFile(matrixPath, "utf8"));
const proposed = [];

for (const directory of ["prd", "adr"]) {
  const dir = path.join(root, "docs", directory);
  const files = (await fs.readdir(dir)).filter((file) => file.endsWith(".md"));
  for (const file of files) {
    const relative = path.join("docs", directory, file);
    const text = await fs.readFile(path.join(root, relative), "utf8");
    if (/\*\*Status:\*\*\s*Proposed|## Status\s+\n+\s*Proposed/i.test(text))
      proposed.push(relative);
  }
}

const records = Array.isArray(matrix.records) ? matrix.records : [];
const indexed = new Set(records.flatMap((record) => [record.prd, record.adr]));
const statusDrift = [];
for (const record of records) {
  const text = await fs.readFile(path.join(root, record.prd), "utf8");
  const statusMatch = text.match(
    /\*\*Status:\*\*\s*(Implemented|Partially implemented|Proposed|Blocked)/i,
  );
  const documentedStatus = statusMatch?.[1]?.toLowerCase();
  const normalizedStatus =
    documentedStatus === "partially implemented" ? "partial" : documentedStatus;
  if (!normalizedStatus || normalizedStatus !== record.status) {
    statusDrift.push(
      `${record.prd}: documented=${documentedStatus ?? "missing"}, matrix=${record.status}`,
    );
  }
}
const missing = proposed.filter((file) => !indexed.has(file));
const invalid = records.flatMap((record) => {
  const errors = [];
  if (!record.prd || !record.adr) errors.push("missing PRD or ADR path");
  if (!["implemented", "partial", "blocked"].includes(record.status)) errors.push("invalid status");
  if (!Array.isArray(record.evidence) || record.evidence.length === 0)
    errors.push("missing evidence");
  if (!record.boundary?.trim()) errors.push("missing evidence boundary");
  return errors.length ? [`${record.prd ?? "(unknown)"}: ${errors.join(", ")}`] : [];
});

const result = {
  schemaVersion: matrix.schemaVersion,
  proposedCount: proposed.length,
  trackedCount: proposed.filter((file) => indexed.has(file)).length,
  implementedCount: records.filter((record) => record.status === "implemented").length,
  partialCount: records.filter((record) => record.status === "partial").length,
  missing,
  invalid,
  statusDrift,
  valid: missing.length === 0 && invalid.length === 0 && statusDrift.length === 0,
};
console.log(JSON.stringify(result, null, 2));
if (!result.valid) process.exitCode = 1;
