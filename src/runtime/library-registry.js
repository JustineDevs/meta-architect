import fs from "node:fs/promises";
import path from "node:path";
import catalog from "../../mcp/library-registries.json" with { type: "json" };
import { getMcpRootPath } from "../paths.js";

const DEFAULT_TIMEOUT_MS = 8000;

export function validateLibraryRegistryCatalog(value = catalog) {
  if (
    !value ||
    value.schemaVersion !== "1.0.0" ||
    value.recordType !== "library_registry_catalog" ||
    !Array.isArray(value.registries)
  ) {
    throw new Error("library registry catalog has an invalid schema");
  }
  if (
    value.policy?.readOnly !== true ||
    value.policy?.registryMetadataUnlocksRecommendation !== false
  ) {
    throw new Error("library registry catalog must remain read-only and non-promoting");
  }
  for (const registry of value.registries) {
    if (!registry.id || !registry.ecosystem || !registry.authority || !registry.metadataUrl) {
      throw new Error(
        "library registry entries require identity, ecosystem, authority, and metadataUrl",
      );
    }
    if (!registry.documentation?.startsWith("https://")) {
      throw new Error(`library registry ${registry.id} requires official documentation`);
    }
  }
  return value;
}

export async function loadLibraryRegistryCatalog() {
  const filePath = path.join(getMcpRootPath(), "library-registries.json");
  const value = JSON.parse(await fs.readFile(filePath, "utf8"));
  return validateLibraryRegistryCatalog(value);
}

function normalizePackageName(name) {
  return String(name ?? "").trim();
}

function packageUrl(registry, name) {
  return registry.metadataUrl.replace(
    "{package}",
    encodeURIComponent(name).replaceAll("%2F", "/").toLowerCase(),
  );
}

function metadataFromResponse(registry, packageName, body) {
  if (registry.id === "npm") {
    const latest = body?.["dist-tags"]?.latest ?? body?.distTags?.latest ?? null;
    const versionData = latest ? body?.versions?.[latest] : null;
    return {
      package: packageName,
      registry: registry.id,
      authority: registry.authority,
      latestVersion: latest,
      license: versionData?.license?.type ?? versionData?.license ?? null,
      repository:
        typeof body?.repository === "string" ? body.repository : (body?.repository?.url ?? null),
      homepage: body?.homepage ?? null,
      integrity: versionData?.dist?.integrity ?? null,
      sourceUrl: packageUrl(registry, packageName),
      documentation: registry.documentation,
    };
  }
  if (registry.id === "pypi") {
    return {
      package: packageName,
      registry: registry.id,
      authority: registry.authority,
      latestVersion: body?.info?.version ?? null,
      license: body?.info?.license ?? null,
      repository: body?.info?.project_urls?.Repository ?? body?.info?.home_page ?? null,
      homepage: body?.info?.home_page ?? null,
      sourceUrl: packageUrl(registry, packageName),
      documentation: registry.documentation,
    };
  }
  if (registry.id === "crates") {
    return {
      package: packageName,
      registry: registry.id,
      authority: registry.authority,
      latestVersion: body?.crate?.max_version ?? null,
      license: body?.crate?.license ?? null,
      repository: body?.crate?.repository ?? null,
      homepage: body?.crate?.homepage ?? null,
      sourceUrl: packageUrl(registry, packageName),
      documentation: registry.documentation,
    };
  }
  if (registry.id === "nuget") {
    const leaves = (body?.items ?? []).flatMap((page) => page?.items ?? []);
    const entries = leaves
      .map((item) => item?.catalogEntry)
      .filter((entry) => entry && typeof entry === "object");
    const latestLeaf = entries.at(-1) ?? null;
    const latestStableLeaf =
      entries.findLast(
        (entry) =>
          entry.listed !== false &&
          typeof entry.version === "string" &&
          !entry.version.includes("-"),
      ) ?? latestLeaf;
    return {
      package: packageName,
      registry: registry.id,
      authority: registry.authority,
      latestVersion: latestStableLeaf?.version ?? null,
      latestAvailableVersion: latestLeaf?.version ?? null,
      license:
        latestLeaf?.licenseExpression ??
        latestLeaf?.licenseUrl ??
        latestLeaf?.license?.expression ??
        null,
      repository:
        latestLeaf?.repository?.url ?? latestLeaf?.projectUrl ?? latestLeaf?.repositoryUrl ?? null,
      homepage: latestLeaf?.projectUrl ?? null,
      integrity: null,
      sourceUrl: packageUrl(registry, packageName),
      documentation: registry.documentation,
    };
  }
  return {
    package: packageName,
    registry: registry.id,
    authority: registry.authority,
    latestVersion: null,
    license: null,
    repository: null,
    homepage: null,
    sourceUrl: packageUrl(registry, packageName),
    documentation: registry.documentation,
  };
}

export async function queryLibraryRegistry(
  registry,
  packageName,
  { fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {},
) {
  const name = normalizePackageName(packageName);
  if (!name || !new RegExp(registry.packageNamePattern).test(name)) {
    return {
      status: "SKIPPED",
      package: name,
      registry: registry.id,
      reason: "invalid package identity",
    };
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(packageUrl(registry, name), {
      headers: { accept: "application/json", "user-agent": "meta-architect-sage" },
      signal: controller.signal,
    });
    if (!response.ok) {
      return {
        status: "UNAVAILABLE",
        package: name,
        registry: registry.id,
        httpStatus: response.status,
        sourceUrl: packageUrl(registry, name),
      };
    }
    return { status: "VERIFIED", ...metadataFromResponse(registry, name, await response.json()) };
  } catch (error) {
    return {
      status: "UNAVAILABLE",
      package: name,
      registry: registry.id,
      error: error.name === "AbortError" ? "timeout" : error.message,
      sourceUrl: packageUrl(registry, name),
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function collectLibraryRegistryEvidence({
  technologies = [],
  fetchImpl = fetch,
} = {}) {
  const registries = validateLibraryRegistryCatalog().registries;
  const jobs = [];
  for (const technology of technologies) {
    const name = technology?.name ?? technology;
    const ecosystem = technology?.ecosystem ?? "javascript";
    const registry =
      registries.find((candidate) => candidate.ecosystem === ecosystem) ??
      registries.find((candidate) => candidate.id === "npm");
    if (registry) jobs.push(queryLibraryRegistry(registry, name, { fetchImpl }));
  }
  return Promise.all(jobs);
}
