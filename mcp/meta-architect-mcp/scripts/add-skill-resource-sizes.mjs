import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const buildRoot = path.join(packageRoot, ".mcp-use", "build");
const manifestPath = path.join(buildRoot, "manifest.json");
const entryPath = path.join(buildRoot, "index.js");

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const skillResources = manifest.skills?.resources;
if (!Array.isArray(skillResources)) {
  throw new Error("mcp-use build manifest does not contain a skills resource list");
}

const sizesByDigest = new Map();
for (const resource of skillResources) {
  if (typeof resource?.digest !== "string") {
    throw new Error("A generated skill resource is missing its digest");
  }

  const size =
    typeof resource.text === "string"
      ? Buffer.byteLength(resource.text, "utf8")
      : typeof resource.blob === "string"
        ? Buffer.from(resource.blob, "base64").byteLength
        : undefined;
  if (size === undefined) {
    throw new Error(`Cannot determine byte size for ${resource.uri}`);
  }

  const previous = sizesByDigest.get(resource.digest);
  if (previous !== undefined && previous !== size) {
    throw new Error(`Digest ${resource.digest} has inconsistent resource sizes`);
  }
  sizesByDigest.set(resource.digest, size);
}

let entry = await readFile(entryPath, "utf8");
let patched = 0;
for (const [digest, size] of sizesByDigest) {
  const escapedDigest = digest.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(\\"digest\\": \\"${escapedDigest}\\")(?!,\\n\\s*\\"size\\")`, "g");
  entry = entry.replace(pattern, `$1,\n\t\t\t\t\t\"size\": ${size}`);
  if (entry.includes(`"digest": "${digest}"`)) {
    patched += 1;
  }
}

if (patched !== sizesByDigest.size) {
  throw new Error(
    `Patched ${patched} of ${sizesByDigest.size} generated skill resources; refusing an incomplete build`,
  );
}

await writeFile(entryPath, entry);
console.log(`Added byte sizes to ${patched} generated MCP skill resources`);
