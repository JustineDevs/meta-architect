const DEFAULT_TIMEOUT_MS = 8000;

function parseRepo(repo) {
  const value = String(repo ?? "")
    .trim()
    .replace(/^git\+/, "")
    .replace(/^github:/, "https://github.com/")
    .replace(/^git:\/\//, "https://")
    .replace(/^ssh:\/\//, "https://")
    .replace(/^git@github\.com:/, "https://github.com/")
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git(?:#.*)?$/, "")
    .replace(/\/+$|#.*$/, "");
  const [owner, name] = value.split("/");
  if (!owner || !name || /[^A-Za-z0-9_.-]/.test(owner) || /[^A-Za-z0-9_.-]/.test(name)) {
    throw new Error(`invalid GitHub repository identity: ${repo}`);
  }
  return { owner, name };
}

export function githubRepositoryIdentity(repository) {
  try {
    const { owner, name } = parseRepo(repository);
    return `${owner}/${name}`;
  } catch {
    return null;
  }
}

async function getJson(url, { fetchImpl, signal }) {
  const response = await fetchImpl(url, {
    headers: {
      accept: "application/vnd.github+json",
      "user-agent": "meta-architect-sage",
      ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    },
    signal,
  });
  if (!response.ok) throw new Error(`GitHub REST returned HTTP ${response.status}`);
  return response.json();
}

async function getRawContent(url, { fetchImpl, signal }) {
  const response = await fetchImpl(url, {
    headers: { accept: "text/plain", "user-agent": "meta-architect-sage" },
    signal,
  });
  if (!response.ok) throw new Error(`GitHub raw content returned HTTP ${response.status}`);
  return response.text();
}

async function getText(url, { fetchImpl, signal }) {
  const response = await fetchImpl(url, {
    headers: { accept: "application/atom+xml,text/html", "user-agent": "meta-architect-sage" },
    signal,
  });
  if (!response.ok) throw new Error(`GitHub web returned HTTP ${response.status}`);
  return response.text();
}

function commitFromGitHubFeed(text) {
  return String(text ?? "").match(/\b[a-f0-9]{40}\b/i)?.[0] ?? null;
}

async function verifyPinnedRawContent({ owner, name, commit }, { fetchImpl, signal }) {
  const candidates = [
    "README.md",
    "README",
    "readme.md",
    "readme",
    "LICENSE",
    "LICENSE.md",
    "license",
    "license.md",
    "package.json",
  ];
  const contentEvidence = [];
  for (const file of candidates) {
    try {
      const text = await getRawContent(
        `https://raw.githubusercontent.com/${owner}/${name}/${commit}/${file}`,
        { fetchImpl, signal },
      );
      if (text.trim()) contentEvidence.push(file.toLowerCase());
    } catch {
      // Repositories may use a different README or license filename.
    }
  }
  return contentEvidence;
}

export async function queryPinnedGitHubSource(
  { repo, commit },
  { fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {},
) {
  const { owner, name } = parseRepo(repo);
  if (!/^[a-f0-9]{40}$/i.test(String(commit ?? ""))) {
    return { status: "UNAVAILABLE", repo, reason: "source is not pinned to a full commit" };
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const base = `https://api.github.com/repos/${owner}/${name}`;
  try {
    let commitRecord = null;
    let contentEvidence = [];
    try {
      commitRecord = await getJson(`${base}/commits/${commit}`, {
        fetchImpl,
        signal: controller.signal,
      });
      const contents = await getJson(`${base}/contents?ref=${commit}`, {
        fetchImpl,
        signal: controller.signal,
      });
      const names = Array.isArray(contents)
        ? contents.map((entry) => entry.name.toLowerCase())
        : [];
      contentEvidence = names.filter((entry) => /^(readme|license)(\.|$)/.test(entry));
    } catch {
      contentEvidence = await verifyPinnedRawContent(
        { owner, name, commit },
        { fetchImpl, signal: controller.signal },
      );
    }
    return {
      status: contentEvidence.length > 0 ? "VERIFIED" : "PARTIAL",
      transport: commitRecord ? "github-rest" : "github-raw",
      repo,
      commit,
      sourceUrl: `https://github.com/${owner}/${name}/tree/${commit}`,
      commitUrl: commitRecord?.html_url ?? `https://github.com/${owner}/${name}/commit/${commit}`,
      treeSha: commitRecord?.commit?.tree?.sha ?? null,
      contentEvidence,
      sampleText: `Pinned GitHub repository ${repo} at ${commit}`,
    };
  } catch (error) {
    return {
      status: "UNAVAILABLE",
      transport: "github-raw",
      repo,
      commit,
      sourceUrl: `https://github.com/${owner}/${name}/tree/${commit}`,
      error: error.name === "AbortError" ? "timeout" : error.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function queryGitHubRepositorySource(
  { repository },
  { fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {},
) {
  const repo = githubRepositoryIdentity(repository);
  if (!repo) {
    return {
      status: "UNAVAILABLE",
      repository,
      reason: "source is not a GitHub repository",
    };
  }
  const { owner, name } = parseRepo(repo);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let branch = null;
    let commit = null;
    try {
      const repositoryResponse = await getJson(`https://api.github.com/repos/${owner}/${name}`, {
        fetchImpl,
        signal: controller.signal,
      });
      branch = repositoryResponse.default_branch;
      if (typeof branch !== "string" || !branch.trim()) {
        return { status: "UNAVAILABLE", repo, reason: "GitHub repository has no default branch" };
      }
      const commitResponse = await getJson(
        `https://api.github.com/repos/${owner}/${name}/commits/${encodeURIComponent(branch)}`,
        { fetchImpl, signal: controller.signal },
      );
      commit = commitResponse.sha;
    } catch (apiError) {
      const feed = await getText(`https://github.com/${owner}/${name}/commits/HEAD.atom`, {
        fetchImpl,
        signal: controller.signal,
      });
      commit = commitFromGitHubFeed(feed);
      branch = "HEAD";
      if (!commit) throw apiError;
    }
    if (typeof branch !== "string" || !branch.trim()) {
      return { status: "UNAVAILABLE", repo, reason: "GitHub repository has no default branch" };
    }
    if (!/^[a-f0-9]{40}$/i.test(String(commit ?? ""))) {
      return { status: "UNAVAILABLE", repo, reason: "GitHub did not return a full commit SHA" };
    }
    const pinned = await queryPinnedGitHubSource({ repo, commit }, { fetchImpl, timeoutMs });
    return {
      ...pinned,
      repository,
      defaultBranch: branch,
      resolvedFrom: branch === "HEAD" ? "github-atom-feed" : "github-default-branch",
    };
  } catch (error) {
    return {
      status: "UNAVAILABLE",
      repo,
      repository,
      transport: "github-rest",
      error: error.name === "AbortError" ? "timeout" : error.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}
