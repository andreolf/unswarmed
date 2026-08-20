// Format the unswarmed issues as human-readable text or JSON.

export function toText(repo, results, total) {
  const lines = [];
  lines.push(`# unswarmed — ${repo}`);
  lines.push('');
  lines.push(`${results.length} of ${total} candidate issue(s) have no competing open PR and no assignee.`);
  lines.push('');
  if (results.length === 0) {
    lines.push('None — every candidate is already claimed or has an open PR. Try a different label or repo.');
    return lines.join('\n');
  }
  lines.push('| # | age | comments | title |');
  lines.push('|---|---:|---:|---|');
  for (const r of results) {
    lines.push(`| [#${r.number}](${r.url}) | ${r.ageDays ?? '?'}d | ${r.comments} | ${escape(r.title)} |`);
  }
  lines.push('');
  lines.push('> "unswarmed" = no open PR references the issue (via title/body/branch) and no assignee.');
  lines.push('> Heuristic: a PR that links an issue only through GitHub\'s UI (no `#N` mention) can be missed.');
  return lines.join('\n');
}

export function toJson(repo, results, total) {
  return JSON.stringify({ repo, total_candidates: total, unswarmed: results }, null, 2);
}

function escape(s) {
  return String(s || '').replace(/\|/g, '\\|').slice(0, 100);
}
