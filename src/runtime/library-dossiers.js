import fs from "node:fs/promises";
import path from "node:path";
import collections from "../../mcp/library-collections.json" with { type: "json" };
import { getRuntimeWritePath } from "../paths.js";

const REGISTRY_ECOSYSTEMS = {
  npm: "javascript",
  pypi: "python",
  crates: "rust",
  nuget: "dotnet",
};

function validateCatalog(value = collections) {
  if (
    value?.schemaVersion !== "1.0.0" ||
    value?.recordType !== "library_collection_catalog" ||
    value?.policy?.readOnly !== true ||
    value?.policy?.dossierUnlocksRecommendation !== false ||
    !Array.isArray(value.collections)
  ) {
    throw new Error("library collection catalog has an invalid or unsafe schema");
  }
  return value;
}

function collectionFor(entry) {
  const ecosystem = REGISTRY_ECOSYSTEMS[entry.registry] ?? entry.registry;
  return (
    validateCatalog().collections.find((collection) => collection.ecosystems.includes(ecosystem)) ??
    null
  );
}

function repositoryIdentity(repository) {
  if (typeof repository !== "string") return null;
  const match = repository.match(/github\.com[/:]([^/]+)\/([^/#]+?)(?:\.git)?(?:#.*)?$/i);
  return match ? `${match[1]}/${match[2]}` : null;
}

function safeName(value) {
  return encodeURIComponent(String(value)).replaceAll("%", "_");
}

export function createLibraryDossier({ entry, sourceEntry = null, recordedAt }) {
  const collection = collectionFor(entry);
  const ecosystem = REGISTRY_ECOSYSTEMS[entry.registry] ?? entry.registry;
  const repository = repositoryIdentity(entry.repository);
  const upstreamVerified = sourceEntry?.evidenceGrade === "VERIFIED";
  return {
    schemaVersion: "1.0.0",
    recordType: "library_dossier",
    package: entry.package,
    ecosystem,
    collection: collection?.id ?? null,
    policy:
      "Read-only evidence record. This dossier never independently approves a recommendation.",
    observed: {
      registry: entry.registry,
      authority: entry.authority,
      latestVersion: entry.latestVersion ?? null,
      latestAvailableVersion: entry.latestAvailableVersion ?? entry.latestVersion ?? null,
      license: entry.license ?? null,
      repository: entry.repository ?? null,
      homepage: entry.homepage ?? null,
      integrity: entry.integrity ?? null,
    },
    sourceEvidence: {
      registry: {
        status: entry.status,
        url: entry.sourceUrl ?? null,
        documentation: entry.documentation ?? null,
      },
      upstream: {
        status: upstreamVerified ? "VERIFIED" : repository ? "UNVERIFIED" : "MISSING",
        repository: repository ?? null,
        transport: sourceEntry?.liveProbe?.transport ?? null,
        commit: sourceEntry?.pinnedCommit ?? sourceEntry?.liveProbe?.commit ?? null,
      },
    },
    claims: [],
    unknowns: [
      "runtime capability fit",
      "operational behavior under this project's workload",
      "security posture beyond the recorded source and registry facts",
      "migration and maintenance cost",
    ],
    allowedLanes: collection?.allowedLanes ?? [],
    dossierStatus: entry.status === "VERIFIED" && upstreamVerified ? "VERIFIED" : "PARTIAL",
    recordedAt,
  };
}

export async function writeLibraryDossiers({ entries = [], sourceEntries = [] } = {}) {
  const recordedAt = new Date().toISOString();
  const byRepository = new Map(
    sourceEntries.map((source) => [source.repo, source]).filter(([repo]) => Boolean(repo)),
  );
  const dossiers = entries.map((entry) => {
    const sourceEntry = byRepository.get(repositoryIdentity(entry.repository));
    return createLibraryDossier({ entry, sourceEntry, recordedAt });
  });
  const directory = getRuntimeWritePath("evidence", "sage", "library-dossiers");
  await fs.rm(directory, { recursive: true, force: true });
  await fs.mkdir(directory, { recursive: true });
  for (const dossier of dossiers) {
    const ecosystemDirectory = path.join(directory, dossier.ecosystem);
    await fs.mkdir(ecosystemDirectory, { recursive: true });
    await fs.writeFile(
      path.join(ecosystemDirectory, `${safeName(dossier.package)}.json`),
      `${JSON.stringify(dossier, null, 2)}\n`,
      { mode: 0o600 },
    );
  }
  await fs.writeFile(
    path.join(directory, "index.json"),
    `${JSON.stringify(
      {
        schemaVersion: "1.0.0",
        recordType: "library_dossier_index",
        policy: "Dossiers are read-only evidence records and never recommendation approvals.",
        count: dossiers.length,
        verified: dossiers.filter((dossier) => dossier.dossierStatus === "VERIFIED").length,
        partial: dossiers.filter((dossier) => dossier.dossierStatus === "PARTIAL").length,
        records: dossiers.map((dossier) => ({
          package: dossier.package,
          ecosystem: dossier.ecosystem,
          path: `${dossier.ecosystem}/${safeName(dossier.package)}.json`,
          status: dossier.dossierStatus,
        })),
        recordedAt,
      },
      null,
      2,
    )}\n`,
    { mode: 0o600 },
  );
  return { dossiers, directory };
}

export { validateCatalog as validateLibraryCollectionCatalog };
