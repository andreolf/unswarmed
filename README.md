# unswarmed

**Find open-source issues nobody is already fighting over.** In the AI-coding-agent era, the good
bugs in popular repos get 3–7 competing PRs within days. `unswarmed` lists the open issues in a repo
that have **no competing open PR and no assignee** — the ones actually worth your time.

```bash
npx unswarmed issues huggingface/lerobot
npx unswarmed issues godotengine/godot --label "good first issue" --max 100
npx unswarmed issues run-llama/llama_index --json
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
usage: unswarmed issues <owner/repo> [--label "good first issue"] [--max 200] [--include-assigned] [--json]
```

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
- `unswarmed index <repo...>` — the **Swarm Index**: time-to-first-PR, competing-PR rate, PRs-per-issue
  across repos → a data report on the AI-PR flood.
- GraphQL `closingIssuesReferences` for tighter issue↔PR linking.
- Batch mode + a top-100 leaderboard.

## License
MIT
