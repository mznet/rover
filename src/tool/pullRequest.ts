export interface PullRequest {
  host: string;
  owner: string;
  repo: string;
  pr: number;
}

// Any host, so GitHub Enterprise PRs match too.
const PR_RE = /^https:\/\/([^/]+)\/([^/]+)\/([^/]+)\/pull\/(\d+)/;

export const parsePullRequest = (url?: string): PullRequest | null => {
  const match = url ? PR_RE.exec(url) : null;
  if (!match) return null;
  const [, host, owner, repo, pr] = match;
  return { host, owner, repo, pr: Number(pr) };
};
