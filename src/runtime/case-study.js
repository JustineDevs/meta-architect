import { execFile, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { getRepoRoot } from "../paths.js";

const execFileAsync = promisify(execFile);
const CASE_STUDY_SCHEMA_VERSION = "1.0.0";
const CASE_STUDY_STATUSES = new Set(["Proven", "Partial", "Blocked", "Not tested"]);
const IMPLEMENTATION_PREFIXES = ["bin/", "mcp/", "plugins/", "scripts/", "skills/", "src/"];
const IMPLEMENTATION_FILES = new Set(["package.json", "package-lock.json"]);
const FINGERPRINT_IGNORED = new Set([
  ".git",
  ".ma",
  "node_modules",
  "dist",
  "build",
  ".next",
  ".turbo",
  "coverage",
  ".cache",
]);

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isImplementationPath(relativePath) {
  return (
    IMPLEMENTATION_FILES.has(relativePath) ||
    IMPLEMENTATION_PREFIXES.some((prefix) => relativePath.startsWith(prefix))
  );
}

async function listImplementationFiles(root) {
  try {
    const { stdout } = await execFileAsync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
      cwd: root,
      maxBuffer: 4 * 1024 * 1024,
    });
    return stdout
      .split("\0")
      .filter(Boolean)
      .filter(isImplementationPath)
      .filter((relativePath) => fsSync.existsSync(path.join(root, relativePath)))
      .sort();
  } catch {
    return listImplementationFilesFromTree(root);
  }
}

async function listImplementationFilesFromTree(root, current = root, output = []) {
  for (const entry of await fs.readdir(current, { withFileTypes: true })) {
    if (entry.name.startsWith(".") && entry.name !== ".github") continue;
    if (entry.isDirectory() && FINGERPRINT_IGNORED.has(entry.name)) continue;
    const absolute = path.join(current, entry.name);
    const relative = path.relative(root, absolute).split(path.sep).join("/");
    if (entry.isDirectory()) {
      await listImplementationFilesFromTree(root, absolute, output);
    } else if (entry.isFile() && isImplementationPath(relative)) {
      output.push(relative);
    }
  }
  return output.sort();
}

export async function computeImplementationFingerprint(root = getRepoRoot()) {
  const hash = crypto.createHash("sha256");
  for (const relativePath of await listImplementationFiles(root)) {
    hash.update(relativePath);
    hash.update("\0");
    hash.update(await fs.readFile(path.join(root, relativePath)));
    hash.update("\0");
  }
  return hash.digest("hex");
}

export function computeImplementationFingerprintSync(root = getRepoRoot()) {
  const hash = crypto.createHash("sha256");
  const output = requireGitFilesSync(root);
  for (const relativePath of output) {
    hash.update(relativePath);
    hash.update("\0");
    hash.update(fsSync.readFileSync(path.join(root, relativePath)));
    hash.update("\0");
  }
  return hash.digest("hex");
}

function requireGitFilesSync(root) {
  return execFileSync("git", ["ls-files", "-c", "-o", "--exclude-standard", "-z"], {
    cwd: root,
    maxBuffer: 4 * 1024 * 1024,
    encoding: "utf8",
  })
    .split("\0")
    .filter(Boolean)
    .filter(isImplementationPath)
    .filter((relativePath) => fsSync.existsSync(path.join(root, relativePath)))
    .sort();
}

export function validateCommittedCaseStudies(root = getRepoRoot()) {
  const directory = path.join(root, "docs", "qa", "case-studies");
  const expectedFingerprint = computeImplementationFingerprintSync(root);
  if (!fsSync.existsSync(directory)) {
    return { valid: false, errors: ["docs/qa/case-studies is missing"], expectedFingerprint };
  }
  const files = fsSync
    .readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort();
  const errors = [];
  let proven = 0;
  for (const file of files) {
    let receipt;
    try {
      receipt = JSON.parse(fsSync.readFileSync(path.join(directory, file), "utf8"));
    } catch (error) {
      errors.push(`${file}: invalid JSON (${error.message})`);
      continue;
    }
    const result = validateCaseStudyReceipt(receipt, { expectedFingerprint });
    if (!result.valid) errors.push(`${file}: ${result.errors.join("; ")}`);
    if (result.valid && receipt.status === "Proven") proven += 1;
  }
  if (proven === 0)
    errors.push("no current Proven case study matches the implementation fingerprint");
  return { valid: errors.length === 0, errors, expectedFingerprint, proven, files };
}

export function validateCaseStudyReceipt(receipt, { expectedFingerprint = null } = {}) {
  const errors = [];
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt)) {
    return { valid: false, errors: ["case-study receipt must be an object"] };
  }
  if (receipt.schemaVersion !== CASE_STUDY_SCHEMA_VERSION)
    errors.push(`schemaVersion must be ${CASE_STUDY_SCHEMA_VERSION}`);
  for (const field of [
    "caseStudyId",
    "capability",
    "scenario",
    "userAction",
    "expectedOutcome",
    "observedOutcome",
    "environment",
    "limitations",
  ]) {
    if (!nonEmpty(receipt[field])) errors.push(`${field} is required`);
  }
  if (!Array.isArray(receipt.capabilities) || receipt.capabilities.length === 0) {
    errors.push("capabilities must list the release-scoped surfaces exercised");
  }
  if (
    !receipt.evidenceByCapability ||
    typeof receipt.evidenceByCapability !== "object" ||
    receipt.capabilities?.some(
      (capability) =>
        !Array.isArray(receipt.evidenceByCapability[capability]) ||
        receipt.evidenceByCapability[capability].length === 0,
    )
  ) {
    errors.push("evidenceByCapability must provide evidence for every listed capability");
  }
  if (!CASE_STUDY_STATUSES.has(receipt.status))
    errors.push("status must be a supported case-study status");
  if (
    !Array.isArray(receipt.evidence) ||
    receipt.evidence.length === 0 ||
    !receipt.evidence.every(nonEmpty)
  ) {
    errors.push("evidence must contain at least one non-empty item");
  }
  if (!/^[a-f0-9]{64}$/.test(receipt.implementationFingerprint ?? "")) {
    errors.push("implementationFingerprint must be a SHA-256 hex digest");
  } else if (expectedFingerprint && receipt.implementationFingerprint !== expectedFingerprint) {
    errors.push("case-study evidence is stale for the current Meta-Architect implementation");
  }
  if (!nonEmpty(receipt.recordedAt) || Number.isNaN(Date.parse(receipt.recordedAt))) {
    errors.push("recordedAt must be an ISO timestamp");
  }
  return { valid: errors.length === 0, errors };
}

export async function isMetaArchitectRepository(root = getRepoRoot()) {
  try {
    const packageJson = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
    return packageJson.name === "@jstn-sdk/ma";
  } catch {
    return false;
  }
}

export function getCaseStudyReceiptPath(root = getRepoRoot()) {
  return path.join(root, ".ma", "evidence", "real-world-case-study.json");
}

export async function readCaseStudyReceipt(root = getRepoRoot()) {
  try {
    return JSON.parse(await fs.readFile(getCaseStudyReceiptPath(root), "utf8"));
  } catch {
    return null;
  }
}

export async function writeCaseStudyReceipt(receipt, root = getRepoRoot()) {
  const result = validateCaseStudyReceipt(receipt);
  if (!result.valid) throw new Error(`Invalid case-study receipt: ${result.errors.join("; ")}`);
  const receiptPath = getCaseStudyReceiptPath(root);
  await fs.mkdir(path.dirname(receiptPath), { recursive: true });
  await fs.writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`, { mode: 0o600 });
  return receiptPath;
}

export async function hasImplementationChanges(root = getRepoRoot()) {
  try {
    const scope = [...IMPLEMENTATION_PREFIXES, ...IMPLEMENTATION_FILES];
    const { stdout: workingTree } = await execFileAsync(
      "git",
      ["status", "--porcelain", "--", ...scope],
      { cwd: root },
    );
    if (workingTree.trim()) return true;
    const { stdout: latestCommit } = await execFileAsync(
      "git",
      ["diff", "--name-only", "HEAD^", "HEAD", "--", ...scope],
      { cwd: root },
    );
    return latestCommit.trim().length > 0;
  } catch {
    return false;
  }
}

export async function getCaseStudyGateStatus(root = getRepoRoot()) {
  if (!(await isMetaArchitectRepository(root)))
    return { required: false, valid: true, reason: "not-meta-architect-repository" };
  if (!(await hasImplementationChanges(root)))
    return { required: false, valid: true, reason: "no-implementation-change-detected" };
  const expectedFingerprint = await computeImplementationFingerprint(root);
  const receipt = await readCaseStudyReceipt(root);
  const validation = validateCaseStudyReceipt(receipt, { expectedFingerprint });
  return {
    required: true,
    valid: validation.valid && receipt.status === "Proven",
    errors: validation.errors,
    receipt,
    expectedFingerprint,
  };
}

export async function assertCaseStudyGate(root = getRepoRoot()) {
  const status = await getCaseStudyGateStatus(root);
  if (!status.required || status.valid) return status;
  throw new Error(
    `Meta-Architect case-study gate blocked: ${status.errors.join("; ") || "status must be Proven"}. Run a real case study and record a fresh receipt before completing this change.`,
  );
}

export { CASE_STUDY_SCHEMA_VERSION };
