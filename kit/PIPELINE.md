# Kit pipeline

Every Friday at 3:00 AM Central, Windows Task Scheduler on the author's PC runs Claude Code headless (`claude -p "/kit-refresh"`) in `~\Projects\Personal\Project-Kit-Pipeline`. It re-verifies kit/KIT.md and kit/layout.json against official Anthropic sources, applies confirmed changes, removes stale practices, logs to CHANGELOG.md, commits and pushes.

## Weekly run

1. **Read state.** KIT.md, layout.json, this file, CHANGELOG.md, the last run report, config/sources.md, config/watchlist.md.
2. **Collect.** The changelog back to the "Last reviewed" version, the Tier 1 docs pages, Anthropic posts from the last 7 days, each watchlist repo, and the pages behind `docs/anthropic/` (whose "Re-checked" dates the run updates).
3. **Propose.** Each candidate as ADD, UPDATE, DEPRECATE or REMOVE, with the KIT.md line, source URL and supporting sentence.
4. **Verify blind.** A fresh subagent gets only the candidates and URLs, opens each, marks CONFIRMED or REJECTED. Only CONFIRMED go ahead.
5. **Sweep for staleness.** The rules below.
6. **Apply.** At most 10 edits; a changed row in layout.json counts as one. Change a layout row in layout.json, never between the `layout:start` and `layout:end` markers in KIT.md, which the sync script rewrites. Bigger changes go to "Proposals for the owner" in the run report. Update "Last reviewed" and re-date the Claude prompt.
7. **Log.** CHANGELOG.md entry, runs/YYYY-MM-DD.md, snapshots/YYYY-MM-DD.md, `node tools/sync-kit.mjs` (renders the layout table and copies KIT.md and layout.json into the project-kit plugin) then `node tools/sync-kit.mjs --check`, which must exit 0, git commit, then a fresh blind push-reviewer. The run never pushes: `run-weekly.ps1` pushes only when the reviewer's PASS is recorded for HEAD.
8. **Report.** Final output saved to runs/YYYY-MM-DD-HHmmss-output.txt.

## Source tiers

Only Tier 1 can confirm a practice. Tiers 2 and 3 point the run at something to check in Tier 1.

| Tier | Sources | Can confirm a kit line? |
| --- | --- | --- |
| 1 | Claude Code docs and changelog (code.claude.com), GitHub repos owned by `anthropics`, anthropic.com and claude.com posts | Yes |
| 2 | Agent Skills spec (agentskills.io), anthropics/claude-plugins-community | Skill file format only, where Claude Code's docs don't contradict it |
| 3 | awesome-claude-code, blogs, forums, videos, other repos | No: leads only |

When Tier 1 and Tier 2 disagree, Tier 1 wins and the kit notes the difference.

## Staleness and deletion rules

These rules apply to every tag in KIT.md and to the `tag` of every entry in layout.json.

| Claim state | Run action |
| --- | --- |
| [checked], 28 days old or more (a KIT.md tag, or a layout.json entry's `tag`) | Re-open its source. Still true: bump the date. Changed: fix the line. |
| [checked], source gone or no longer says it | Find the Tier 1 page that does. None: delete the line and log why. |
| Contradicted by the changelog or docs | Fix the line; if the practice no longer applies, delete it. |
| Version note for a version released 60+ days ago | Delete the note, keep the rule. |
| [reasoned], 56 days old or more | Verify to [checked] or delete. |
| [measured] | Keep. If a Tier 1 source covers it, convert to [checked]; if one contradicts it, fix or delete and log why. |
| Skills and repos row | Drop if archived or deprecated, or a Tier 2-3 entry has no commit in 90 days. |

New skills and repos: at most 2 per run, only Tier 1, or Tier 2 with a stated license and a commit in the last 90 days. Every deletion is in CHANGELOG.md; git history restores anything removed by mistake.

## Setup

| Piece | Setting |
| --- | --- |
| Project | `~\Projects\Personal\Project-Kit-Pipeline` (git repo) |
| Procedure | `.claude\skills\kit-refresh\SKILL.md`; edit it to change the run |
| Runner | `run-weekly.ps1`, called by Task Scheduler task "Project kit weekly refresh", Fridays 3:00 AM, wakes the PC, runs late if missed |
| Permissions | `.claude\settings.json` allow-list; anything else is refused in headless mode |
| Auth | `CLAUDE_CODE_OAUTH_TOKEN` user environment variable from `claude setup-token` |
| By hand | Open Claude Code in the folder and type `/kit-refresh` |
