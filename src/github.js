// Thin GitHub REST layer. Zero dependencies (Node 18+ global fetch).
// Auth token comes from GITHUB_TOKEN / GH_TOKEN, or `gh auth token`.
import { execSync } from 'node:child_process';

export function resolveToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    const t = execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (t) return t;
  } catch {
    /* gh not installed / not logged in */
  }
  return null;
}

const API = 'https://api.github.com';

async function ghGet(path, token) {
  const res = await fetch(API + path, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'unswarmed',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0') {
    throw new Error('GitHub rate limit exceeded. Set GITHUB_TOKEN or run `gh auth login`.');
  }
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}: ${(await res.text()).slice(0, 160)}`);
  return { body: await res.json(), link: res.headers.get('link') || '' };
}

// Follow REST pagination via the Link header, up to `max` items.
async function paginate(pathFor, token, max) {
  const out = [];
  let page = 1;
  while (out.length < max) {
    const { body, link } = await ghGet(pathFor(page), token);
    if (!Array.isArray(body) || body.length === 0) break;
    out.push(...body);
    if (!link.includes('rel="next"')) break;
    page += 1;
  }
  return out.slice(0, max);
}

// All open PRs (only fields we need).
export async function getOpenPRs(repo, token, max = 1000) {
  const raw = await paginate(
    (p) => `/repos/${repo}/pulls?state=open&per_page=100&page=${p}`,
    token,
    max,
  );
  return raw.map((pr) => ({ title: pr.title, body: pr.body, headRef: pr.head?.ref }));
}

// Open issues carrying a given label (the issues endpoint also returns PRs — flag them).
export async function getLabeledIssues(repo, label, token, max = 200) {
  const enc = encodeURIComponent(label);
  const raw = await paginate(
    (p) => `/repos/${repo}/issues?state=open&labels=${enc}&per_page=100&page=${p}`,
    token,
    max,
  );
  return raw.map((i) => ({
    number: i.number,
    title: i.title,
    url: i.html_url,
    comments: i.comments,
    assignees: (i.assignees || []).map((a) => a.login),
    createdAt: i.created_at,
    isPullRequest: Boolean(i.pull_request),
  }));
}
