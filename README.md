# Project Kit

A starter kit for setting up Claude Code in any project folder so that no file or setting is missed, and a script proves it.

It has three parts:

- **The kit** (`kit/KIT.md`): how Claude Code loads its files, the full layout table, templates for `CLAUDE.md`, a project skill, agents and settings, and a staged setup prompt. Every claim is tagged `[checked <date>, <link>]`, `[reasoned]` or `[measured]`.
- **The layout catalog** (`kit/layout.json`): the 41 files and settings a project can carry. Each has a tier (core, when, optional, managed, avoid), the condition for needing it, how git treats it, and where it takes effect (local, cloud, Project thread).
- **The plugin** (`plugins/project-kit`): `/project-kit:new-project <folder> <purpose>` sets a project up from the kit and runs a checker until it prints `LAYOUT: PASS`. `/project-kit:check-layout <folder>` runs the checker again later. The checker is plain Node with no dependencies.

Anthropic's own guidance, dated, is in [docs/anthropic/](docs/anthropic/): how to set up a project, and how to write the prompt for a long build. Each file says when its pages were read and when they were last re-checked.

## Install the plugin

You need [Claude Code](https://code.claude.com) and a GitHub account. In a terminal:

```powershell
claude plugin install project-kit --marketplace Chosen-3/Project-kit
```

Then, in Claude Code: `/project-kit:new-project <folder> <purpose>`. It keeps files that already exist, adds what is missing, makes one first commit in a new repo, and never pushes.

Without the plugin, open Claude Code in the project folder and paste the "Claude prompt" at the end of `kit/KIT.md`. It reads the templates from that file.

## Check the repo itself

```powershell
node tools/sync-kit.mjs --check
node --test tests/*.test.mjs
```

The first confirms the layout table in `KIT.md` and the plugin's copies match `kit/layout.json`. The second runs the tests for the sync script and the layout checker.

## How it stays current

The author's copy is re-read against Anthropic's docs every week by a Claude Code run, which re-verifies each `[checked]` claim older than 28 days and removes what no longer holds. `kit/PIPELINE.md` describes that run; the scripts it names are not in this repo. This repo is updated from that copy, so check `CHANGELOG.md` and the dates in `docs/anthropic/` before relying on a line.

## Files

| Path | What it is |
| --- | --- |
| `kit/KIT.md` | The kit |
| `kit/layout.json` | The layout catalog |
| `kit/PIPELINE.md` | How the weekly refresh works |
| `plugins/project-kit/` | The plugin and its checker; its `KIT.md` and `layout.json` are copies written by `tools/sync-kit.mjs` |
| `tools/sync-kit.mjs` | Validates the catalog, renders the layout table into `KIT.md`, copies the files into the plugin |
| `tests/` | Tests for the sync script and the checker |
| `docs/anthropic/` | Anthropic best practice and prompt guidance, dated, with the full research notes |
| `CHANGELOG.md` | One entry per refresh |

## Licence

MIT. See `LICENSE`.
