// Offline unit tests for the pure core (no network).
import { extractRefs, extractClosingRefs, extractBranchRefs, swarmedIssueNumbers, findUnswarmed, daysSince, referencedIssueCounts, computeIndex } from '../src/core.js';

let fails = 0;
const check = (name, cond) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); if (!cond) fails++; };

// extractRefs
check('extractRefs finds #123', extractRefs('fixes #123 and #45').has(123));
check('extractRefs finds multiple', extractRefs('see #1, #2').size === 2);
check('extractRefs ignores non-refs', !extractRefs('v1.2 released').has(2));

// extractBranchRefs
check('branch fix/foo-3246 -> 3246', extractBranchRefs('fix/foo-3246').has(3246));
check('branch issue-305 -> 305', extractBranchRefs('issue-305').has(305));

// extractClosingRefs: only counts closing keywords, not incidental mentions
check('closing "fixes #12"', extractClosingRefs('fixes #12').has(12));
check('closing "closes #7"', extractClosingRefs('closes #7').has(7));
check('closing ignores incidental "related to #99"', !extractClosingRefs('related to #99').has(99));

// swarmedIssueNumbers
const prs = [
  { title: 'fix: temperature (#7485)', body: '', headRef: 'fix/temp' },
  { title: 'wip', body: 'closes #305', headRef: 'fix/autoreset-305' },
  { title: 'unrelated', body: 'see also #4242 for context', headRef: 'chore/x' }, // incidental — must NOT swarm
];
const swarmed = swarmedIssueNumbers(prs);
check('swarmed includes title ref 7485', swarmed.has(7485));
check('swarmed includes body closing ref 305', swarmed.has(305));
check('swarmed EXCLUDES incidental body mention 4242', !swarmed.has(4242));

// findUnswarmed
const issues = [
  { number: 7485, title: 'taken by PR', url: 'u', comments: 1, assignees: [], isPullRequest: false, createdAt: '2026-08-01T00:00:00Z' },
  { number: 999, title: 'free', url: 'u', comments: 0, assignees: [], isPullRequest: false, createdAt: '2026-08-10T00:00:00Z' },
  { number: 888, title: 'assigned', url: 'u', comments: 0, assignees: ['someone'], isPullRequest: false, createdAt: '2026-08-10T00:00:00Z' },
  { number: 777, title: 'actually a PR', url: 'u', comments: 0, assignees: [], isPullRequest: true, createdAt: '2026-08-10T00:00:00Z' },
];
const un = findUnswarmed(issues, swarmed);
check('unswarmed keeps only #999', un.length === 1 && un[0].number === 999);
check('unswarmed drops swarmed #7485', !un.find((r) => r.number === 7485));
check('unswarmed drops assigned #888', !un.find((r) => r.number === 888));
check('unswarmed drops PR #777', !un.find((r) => r.number === 777));

const withAssigned = findUnswarmed(issues, swarmed, { includeAssigned: true });
check('--include-assigned keeps #888', !!withAssigned.find((r) => r.number === 888));

// daysSince
check('daysSince computes', daysSince('2026-08-01T00:00:00Z', Date.parse('2026-08-11T00:00:00Z')) === 10);

// referencedIssueCounts + computeIndex
const idxPRs = [
  { title: 'a (#10)', body: '', headRef: 'x' },
  { title: 'b', body: 'fixes #10', headRef: 'y' },      // #10 now has 2 PRs
  { title: 'c', body: 'closes #20', headRef: 'z' },     // #20 has 1 PR
];
const counts = referencedIssueCounts(idxPRs);
check('referencedIssueCounts #10 -> 2 PRs', counts.get(10) === 2);
check('referencedIssueCounts #20 -> 1 PR', counts.get(20) === 1);

const idxIssues = [
  { number: 10, isPullRequest: false }, // swarmed (2 PRs)
  { number: 20, isPullRequest: false }, // swarmed (1 PR)
  { number: 30, isPullRequest: false }, // free
  { number: 99, isPullRequest: true },  // a PR, not a candidate
];
const m = computeIndex(idxIssues, counts);
check('index candidates=3 (PR excluded)', m.candidates === 3);
check('index swarmed=2', m.swarmed === 2);
check('index unswarmed=1', m.unswarmed === 1);
check('index swarmedPct=67', m.swarmedPct === 67);
check('index avgPRsPerSwarmed=1.5', m.avgPRsPerSwarmed === 1.5);
check('index maxPRsOnOneIssue=2', m.maxPRsOnOneIssue === 2);
check('index empty repo -> 0', computeIndex([], new Map()).swarmIndex === 0);

console.log(fails ? `\n${fails} test(s) failed` : '\nall tests passed');
process.exit(fails ? 1 : 0);
