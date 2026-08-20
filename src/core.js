// Pure logic (no network) — unit-tested offline.
// Given the open PRs and the candidate issues, decide which issues are "unswarmed":
// nobody has an open PR referencing them, and nobody is assigned.

// Extract issue/PR numbers referenced in free text: `#123`.
export function extractRefs(text) {
  const out = new Set();
  if (!text) return out;
  for (const m of String(text).matchAll(/#(\d{1,7})\b/g)) out.add(Number(m[1]));
  return out;
}

// Extract only *closing* references (GitHub's linking keywords). Used on PR bodies so an
// incidental "related to #123" doesn't wrongly mark #123 as taken — only "fixes #123" does.
export function extractClosingRefs(text) {
  const out = new Set();
  if (!text) return out;
  const re = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\b[:\s]+#(\d{1,7})\b/gi;
  for (const m of String(text).matchAll(re)) out.add(Number(m[1]));
  return out;
}

// Also pick up numbers embedded in branch names like `fix/foo-3246` or `issue-305`.
export function extractBranchRefs(branch) {
  const out = new Set();
  if (!branch) return out;
  for (const m of String(branch).matchAll(/(?:^|[^0-9])(\d{2,7})(?:$|[^0-9])/g)) out.add(Number(m[1]));
  return out;
}

// Build the set of issue numbers that already have an open PR "circling" them.
export function swarmedIssueNumbers(openPRs) {
  const swarmed = new Set();
  for (const pr of openPRs) {
    for (const n of extractRefs(pr.title)) swarmed.add(n); // title mention = strong signal
    for (const n of extractClosingRefs(pr.body)) swarmed.add(n); // body: closing keyword only
    for (const n of extractBranchRefs(pr.headRef)) swarmed.add(n);
  }
  return swarmed;
}

// Filter candidate issues down to the genuinely-uncontested ones.
// opts.includeAssigned: keep issues that already have an assignee (default false).
export function findUnswarmed(issues, swarmed, opts = {}) {
  const { includeAssigned = false } = opts;
  return issues
    .filter((i) => !i.isPullRequest) // the issues endpoint also returns PRs
    .filter((i) => includeAssigned || (i.assignees?.length ?? 0) === 0)
    .filter((i) => !swarmed.has(i.number))
    .map((i) => ({
      number: i.number,
      title: i.title,
      url: i.url,
      comments: i.comments ?? 0,
      assignees: i.assignees ?? [],
      ageDays: i.createdAt ? daysSince(i.createdAt) : null,
    }));
}

export function daysSince(iso, nowMs) {
  const now = typeof nowMs === 'number' ? nowMs : Date.now();
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 86_400_000));
}
