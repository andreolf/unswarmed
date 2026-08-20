#!/usr/bin/env node
// unswarmed issues <owner/repo> [--label "good first issue"] [--max N] [--include-assigned] [--json]
// unswarmed index  <owner/repo> [<owner/repo> ...] [--label "good first issue"] [--max N] [--json] [--out FILE]
//
// issues: list open issues no open PR is circling and nobody is assigned to.
// index:  the Swarm Index — how contested each repo's open issues are.
import { writeFileSync } from 'node:fs';
import { resolveToken, getOpenPRs, getLabeledIssues } from '../src/github.js';
import { swarmedIssueNumbers, findUnswarmed, referencedIssueCounts, computeIndex } from '../src/core.js';
import { toText, toJson, indexToText, indexToJson } from '../src/report.js';

function parseArgs(argv) {
  const a = { cmd: null, repos: [], label: 'good first issue', max: 200, includeAssigned: false, json: false, out: null };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--label') a.label = argv[++i];
    else if (t === '--max') a.max = parseInt(argv[++i], 10) || a.max;
    else if (t === '--include-assigned') a.includeAssigned = true;
    else if (t === '--json') a.json = true;
    else if (t === '--out') a.out = argv[++i];
    else if (!t.startsWith('-')) positional.push(t);
  }
  a.cmd = positional[0] ?? null;
  a.repos = positional.slice(1);
  return a;
}

function usage() {
  console.error(
    'usage:\n' +
    '  unswarmed issues <owner/repo> [--label "good first issue"] [--max 200] [--include-assigned] [--json]\n' +
    '  unswarmed index  <owner/repo> [<owner/repo> ...] [--label ...] [--max 200] [--json] [--out FILE]',
  );
}

const isRepo = (s) => /^[^/]+\/[^/]+$/.test(s);

async function cmdIssues(a, token) {
  const repo = a.repos[0];
  if (!isRepo(repo)) { usage(); process.exit(2); }
  const [issues, prs] = await Promise.all([
    getLabeledIssues(repo, a.label, token, a.max),
    getOpenPRs(repo, token),
  ]);
  const results = findUnswarmed(issues, swarmedIssueNumbers(prs), { includeAssigned: a.includeAssigned });
  const total = issues.filter((i) => !i.isPullRequest).length;
  console.log(a.json ? toJson(repo, results, total) : toText(repo, results, total));
}

async function cmdIndex(a, token) {
  if (a.repos.length === 0 || !a.repos.every(isRepo)) { usage(); process.exit(2); }
  const rows = [];
  for (const repo of a.repos) {
    process.stderr.write(`scanning ${repo}...\r`);
    try {
      const [issues, prs] = await Promise.all([
        getLabeledIssues(repo, a.label, token, a.max),
        getOpenPRs(repo, token),
      ]);
      rows.push({ repo, metrics: computeIndex(issues, referencedIssueCounts(prs)) });
    } catch (err) {
      rows.push({ repo, error: err.message });
    }
  }
  process.stderr.write('                                        \r');
  const out = a.json ? indexToJson(rows, a.label) : indexToText(rows, a.label);
  if (a.out) { writeFileSync(a.out, out); process.stderr.write(`wrote ${a.out}\n`); }
  else console.log(out);
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (!['issues', 'index'].includes(a.cmd)) { usage(); process.exit(2); }

  const token = resolveToken();
  if (!token) console.error('warning: no token (GITHUB_TOKEN / GH_TOKEN / `gh auth login`); unauthenticated is 60/hr.\n');

  try {
    if (a.cmd === 'issues') await cmdIssues(a, token);
    else await cmdIndex(a, token);
  } catch (err) {
    console.error(`error: ${err.message}`);
    process.exit(1);
  }
  process.exit(0);
}

main();
