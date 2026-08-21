# Launch thread — unswarmed / The OSS Contribution Swarm Index

Real numbers from `unswarmed index` over the 100 most-starred AI repos (2026-08-20):
- 470 good-first-issues across 23 active repos · **44% already have a competing open PR**
- **ollama: one good-first-issue has 15 competing PRs**; avg **11 PRs per contested issue**
- 262 issues still unswarmed
- Framing rule: measurement of contested-ness, NOT a claim any PR is AI-generated. Keep it in every post.

---

## X / Twitter thread

**1/**
I scanned the 100 most-starred AI repos on GitHub.

Of their "good first issues," **44% already have a competing pull request.**

On ollama, one issue has **15 PRs racing to fix it.**

The AI-coding-agent contribution flood — measured. 🧵

**2/**
The pattern I kept hitting: you find a clean bug in a popular repo, open a PR… and there are already 3–7 others. Maintainers are drowning in near-identical AI-generated PRs.

So I measured it. `unswarmed index` counts how many open PRs are already circling each open issue.

**3/**
Worst offenders (share of good-first-issues that already have a competing PR):
- ollama — 100%, avg **11 PRs/issue**
- dify — 82%
- OpenHands — 74% (of 31 issues)
- gemini-cli — 57%

The most contested single issue had **15 open PRs**.

**4/**
This isn't "AI PRs are bad." A competing PR isn't proof of anything, and I'm not naming or judging individual PRs — it's an *aggregate* measurement of how contested contribution has become.

But if you're a new contributor, it means you're often competitor #8 before you start.

**5/**
The flip side: **262 of those issues had zero competing PR and no assignee** — real, uncontested opportunities.

So the tool does both. Point it at a repo:

`npx unswarmed issues <owner/repo>`

→ the issues nobody's already fighting over.

**6/**
And the report:

`npx unswarmed index <repo> <repo> ...`

→ the Swarm Index leaderboard.

Zero dependencies, MIT, uses your GitHub token.
Code + full data: https://github.com/andreolf/unswarmed

Would love to hear which repos you'd want scanned next.

---

## Show HN

**Title:**
`Show HN: unswarmed – find OSS issues that don't already have 15 PRs racing to fix them`

**Body:**
> I kept opening PRs on popular repos only to find 3–7 others already fixing the same bug — the AI-coding-agent flood maintainers keep complaining about. So I built a CLI to (a) find issues *without* a competing PR, and (b) measure how contested repos are.
>
> Running the index over the 100 most-starred AI repos: of their "good first issues," **44% already have a competing open PR**, and on ollama one issue has **15**. But 262 issues had none — real opportunities the tool surfaces.
>
> It's heuristic and deliberately aggregate — it detects a PR "circling" an issue via title / closing-keyword body / branch, and never claims a specific PR is AI-generated. `npx unswarmed issues <owner/repo>`.
>
> Code + the full report: https://github.com/andreolf/unswarmed
> Feedback on the linking heuristic (false negatives when a PR links only via GitHub's UI) very welcome.

---

## Where to post
Show HN (US-morning, Tue–Thu) → then the X thread → r/programming, r/ExperiencedDevs, the maintainer community. This is *their* pain; it'll travel. Link the in-repo `swarm-index-report.md` for the data.
