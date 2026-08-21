# unswarmed

**Find open-source issues nobody is already fighting over.** In the AI-coding-agent era, the good
bugs in popular repos get 3–7 competing PRs within days. `unswarmed` lists the open issues in a repo
that have **no competing open PR and no assignee** — the ones actually worth your time.

```bash
# find issues nobody is already fighting over
npx unswarmed issues huggingface/lerobot
npx unswarmed issues godotengine/godot --label "good first issue" --max 100

# measure how contested a set of repos is (the Swarm Index)
npx unswarmed index huggingface/lerobot newton-physics/newton --out swarm.md
```

Requires Node 18+. Zero dependencies. Uses your GitHub token (`GITHUB_TOKEN`, `GH_TOKEN`, or
`gh auth login`) for a 5,000/hr rate limit; works unauthenticated at 60/hr.

## What "unswarmed" means
An issue is **swarmed** if any open PR is already circling it — detected by:
- the issue number in a PR **title** (e.g. `Fix ... (#123)`),
- a **closing keyword** in a PR body (`fixes/closes/resolves #123` — incidental mentions don't count),
- the issue number in a PR **branch name** (e.g. `fix/foo-123`).

Everything else (open, unassigned, no such PR) is **unswarmed** — a real opportunity.

```
usage:
  unswarmed issues <owner/repo> [--label "good first issue"] [--max 200] [--include-assigned] [--json]
  unswarmed index  <owner/repo> [<owner/repo> ...] [--label ...] [--max 200] [--json] [--out FILE]
```

## The Swarm Index (`index`)
Runs across one or many repos and reports how contested their open issues are — candidates, % already
swarmed by a competing PR, average PRs per contested issue, and a 0–100 **Swarm Index**. This is the
data artifact: *"X% of good-first-issues across the top AI repos already have a competing PR."*

## Why
Across a week of hunting contributions, every clean bug in big repos (llama_index, ...) already had
2–7 PRs. Maintainers are drowning in AI-generated PRs. This tool finds where you *won't* be competitor
number eight — and, run across many repos, it measures the phenomenon (see the roadmap).

## Limitations (honest)
- A PR that links an issue only via GitHub's UI (no `#N` in title/body/branch) can be missed → an
  issue may look unswarmed when a PR exists. It's a heuristic, tuned to avoid the opposite error
  (wrongly calling free issues "taken").
- `--label` is exact-match on the repo's label text.

## Roadmap
- Add **time-to-first-PR** to the index (needs PR/issue timestamps).
- GraphQL `closingIssuesReferences` for tighter issue↔PR linking.
- A curated top-100 AI/ML repo list → the launch report.

## License
MIT
