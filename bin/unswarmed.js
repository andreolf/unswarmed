#!/usr/bin/env node
// unswarmed issues <owner/repo> [--label "good first issue"] [--max N] [--include-assigned] [--json]
//
// Lists open issues that NO open PR is already circling and NO one is assigned to —
// the genuinely-uncontested contribution opportunities.
import { resolveToken, getOpenPRs, getLabeledIssues } from '../src/github.js';
import { swarmedIssueNumbers, findUnswarmed } from '../src/core.js';
import { toText, toJson } from '../src/report.js';

function parseArgs(argv) {
  const a = { cmd: null, repo: null, label: 'good first issue', max: 200, includeAssigned: false, json: false };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--label') a.label = argv[++i];
    else if (t === '--max') a.max = parseInt(argv[++i], 10) || a.max;
    else if (t === '--include-assigned') a.includeAssigned = true;
    else if (t === '--json') a.json = true;
    else if (!t.startsWith('-')) rest.push(t);
  }
  a.cmd = rest[0];
  a.repo = rest[1];
  return a;
}

function usage() {
  console.error(
    'usage: unswarmed issues <owner/repo> [--label "good first issue"] [--max 200] [--include-assigned] [--json]',
  );
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a.cmd !== 'issues' || !a.repo || !/^[^/]+\/[^/]+$/.test(a.repo)) {
    usage();
    process.exit(2);
  }

  const token = resolveToken();
  if (!token) {
    console.error('warning: no token found (GITHUB_TOKEN / GH_TOKEN / `gh auth login`). Unauthenticated calls are rate-limited to 60/hr.\n');
  }

  let issues, prs;
  try {
    process.stderr.write('fetching labeled issues + open PRs...\r');
    [issues, prs] = await Promise.all([
      getLabeledIssues(a.repo, a.label, token, a.max),
      getOpenPRs(a.repo, token),
    ]);
    process.stderr.write('                                    \r');
  } catch (err) {
    console.error(`error: ${err.message}`);
    process.exit(1);
  }

  const swarmed = swarmedIssueNumbers(prs);
  const results = findUnswarmed(issues, swarmed, { includeAssigned: a.includeAssigned });
  const total = issues.filter((i) => !i.isPullRequest).length;

  console.log(a.json ? toJson(a.repo, results, total) : toText(a.repo, results, total));
  process.exit(0);
}

main();
