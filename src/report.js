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

// --- index / Swarm Index report ---
// rows: [{ repo, metrics }] (metrics from computeIndex), or {error}.
export function indexToText(rows, label) {
  const ok = rows.filter((r) => r.metrics);
  const lines = [];
  lines.push('# The OSS Contribution Swarm Index');
  lines.push('');
  lines.push(`Label: \`${label}\`. Higher Swarm Index = more contested (competing PRs per open issue).`);
  lines.push('');
  lines.push('| repo | Swarm Index | candidates | swarmed % | avg PRs/contested | max PRs on 1 issue | unswarmed |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|');
  for (const r of [...ok].sort((a, b) => b.metrics.swarmIndex - a.metrics.swarmIndex)) {
    const m = r.metrics;
    lines.push(`| \`${r.repo}\` | **${m.swarmIndex}** | ${m.candidates} | ${m.swarmedPct}% | ${m.avgPRsPerSwarmed} | ${m.maxPRsOnOneIssue} | ${m.unswarmed} |`);
  }
  const skipped = rows.filter((r) => !r.metrics);
  if (skipped.length) {
    lines.push('');
    for (const r of skipped) lines.push(`- skipped \`${r.repo}\`: ${r.error}`);
  }
  if (ok.length) {
    const agg = ok.reduce(
      (s, r) => ({ cand: s.cand + r.metrics.candidates, sw: s.sw + r.metrics.swarmed }),
      { cand: 0, sw: 0 },
    );
    lines.push('');
    lines.push(`**Across ${ok.length} repo(s): ${agg.cand} candidate issues, ${agg.cand ? Math.round((agg.sw / agg.cand) * 100) : 0}% already have a competing PR.**`);
  }
  lines.push('');
  lines.push('> Heuristic: "swarmed" = an open PR references the issue via title / closing-keyword body / branch. Aggregate measurement, not a claim about any specific PR.');
  return lines.join('\n');
}

export function indexToJson(rows, label) {
  return JSON.stringify({ label, repos: rows }, null, 2);
}
