# Claude Code project starter kit

Set Claude Code up inside the project it works on: a `CLAUDE.md`, a `docs/PROJECT.md` that writes down the goal and the tools the work needs, a project skill that ends in checks, a `verifier` agent, and a small settings file. Every other file a project can carry has a row in the layout table below; the setup records a decision for each row, and a script checks that nothing was missed. Work that repeats becomes a pipeline in the same project. Tags: **[checked YYYY-MM-DD, source]** = read in an official Anthropic source on that date. **[reasoned YYYY-MM-DD]** = judgment or recall, not verified. **[measured YYYY-MM-DD, where]** = observed in a real run on that date; no official source covers it. Undated tags count as checked 2026-12-01.

Last reviewed: 2026-12-11, weekly refresh against the Claude Code docs (memory, settings, skills, subagents, plugins, permission modes); changelog checked through v2.1.345. Added by hand since then, not by a weekly run: the layout table, the `docs/PROJECT.md` and Claude Project pack templates and the optional-file templates on 2026-12-16, from the pages in `layout.json`'s `sources` map; the `docs/anthropic/` guides on 2026-12-16, re-checked on 2026-12-17.

Refreshed weekly by Claude Code, Fridays 3:00 AM Central, on the author's PC (`~\Projects\Personal\Project-Kit-Pipeline`). Each run re-verifies any [checked] claim older than 28 days and removes what no longer holds. How it runs: [PIPELINE.md](PIPELINE.md). Changes: [CHANGELOG.md](../CHANGELOG.md). The public copy is exported from that private repo by hand, so it can trail a run by some days.

## Why projects, not standalone agents

- Put Claude Code in the project folder, not in a separate agent folder. The project's own files say how to run and check the work, so Claude has something real to test against. A standalone agent folder with a persona and its own memory repeats that setup without the code or the checks. [reasoned 2026-12-09]
- Give Claude a check that comes back pass or fail: a test file, a build's exit code, a linter, a script that diffs output against a fixture, or a screenshot beside the mockup. The most useful line in `CLAUDE.md` is the command that runs it. Ask for evidence: the command and its output. [checked 2026-12-09, [best-practices](https://code.claude.com/docs/en/best-practices)]
- Use agent files for work that needs its own context or fewer tools. Each subagent runs in its own context window with its own prompt and tool access, and only its final message comes back. [checked 2026-12-09, [claude-directory](https://code.claude.com/docs/en/claude-directory), [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)] Good fits: a reviewer or verifier that checks work it didn't write, a researcher that reads many files and returns a summary.
- One builder: the main session writes the project's files; agents read, run checks and report. Two writers on the same files undo each other's work. [reasoned 2026-12-09]
- Make a plugin only to share the setup: skills, agents, hooks and MCP servers work on their own in a project, and a plugin is for sharing them with others, installing them in several projects, or publishing versioned releases. [checked 2026-12-09, [plugins/create](https://code.claude.com/docs/en/plugins/create)]

## How the files load

- `CLAUDE.md` in the folder you launch `claude` from loads in full every session. Target under 200 lines. [checked]
- `@path` imports in `CLAUDE.md` load the whole file every session, resolve relative to the importing file, and can nest 4 deep. Link long docs by path instead of importing them. [checked] Keep an import on its own line with nothing after it: before v2.1.339 an import followed by a comma or period didn't load. [checked 2026-12-08, [changelog](https://code.claude.com/docs/en/changelog)]
- A project with an `AGENTS.md` stops loading it once a `CLAUDE.md` or `CLAUDE.local.md` exists in the folder or above. To keep it, import it from `CLAUDE.md` with `@AGENTS.md` on its own line. [checked 2026-12-11, [memory#agents-md](https://code.claude.com/docs/en/memory#agents-md)]
- HTML comments (`<!-- -->`) are stripped before Claude sees `CLAUDE.md`, so the notes in the templates below cost no context. [checked]
- Auto memory is per project: Claude Code keeps it in `~/.claude/projects/<project>/memory/`, and only the first 200 lines or 25KB of its `MEMORY.md` index load at session start. Claude writes it; don't `@import` it. [checked]
- Global rules for every project: put them in `~/.claude/CLAUDE.md` (`$env:USERPROFILE\.claude\CLAUDE.md` in PowerShell), which loads in every project. [checked] That beats importing a shared file: an import from outside the project folder triggers an approval prompt. [checked]
- Each agent file's `description` sits in every session's agent listing; keep descriptions specific so Claude picks the right agent, and the whole set within the 15,000-token description budget. [checked 2026-12-09, [sub-agents](https://code.claude.com/docs/en/sub-agents)]

## Folder layout

```
<project>\                       your repo: code, docs or data
  CLAUDE.md                      what it is, how to run and check it, hard rules
  CLAUDE.local.md                machine-only notes; gitignore it
  docs\PROJECT.md                the goal, done means, the tools and what needs the owner
  .claude\
    settings.json                permissions, shared with the repo
    kit-layout.json              one decision per layout entry; the checker reads it
    skills\
      <project-name>\SKILL.md    run, change, verify; ends with ## Verify
      <pipeline>\SKILL.md        optional: a repeating flow, stage by stage
    agents\
      verifier.md                runs the Verify checks in a fresh context
      <role>.md                  optional: reviewer, critic, researcher
    rules\                       optional extra rule files
```

`CLAUDE.local.md` and `.claude\rules\` are documented and current. [checked] Skills must live at `.claude\skills\<name>\SKILL.md`; a top-level `skills\` folder isn't discovered. [checked] Agent files live at `.claude\agents\<name>.md`; check them into git so the project carries them. [checked 2026-12-09, [sub-agents](https://code.claude.com/docs/en/sub-agents)]

The table below lists every file and setting a project can carry, from `kit/layout.json`. Its Tier column says when to make each one: `core` in every project, `when` only if its condition holds, `optional` only when the owner asks, `managed` never by hand because Claude Code or the account writes it, and `avoid` not at all. [reasoned 2026-12-16] Its Takes effect column says whether the file works in a local session, in a cloud session started on the repository, and in a thread a Project starts: a Project thread reads `CLAUDE.md`, `.claude/rules/`, skills, agents and commands, but not `.mcp.json` nor the hooks, permission rules or `env` in `.claude/settings.json`. [checked 2026-12-16, [claude-projects](https://code.claude.com/docs/en/claude-projects), [cloud-environments](https://code.claude.com/docs/en/cloud-environments)]

The setup records one decision per row in the project's `.claude/kit-layout.json` (kept, created, skipped, proposed or managed, with a reason), and `check-layout.mjs`, beside the plugin's copy of this file, checks the decisions and the files and prints `LAYOUT: PASS` or `LAYOUT: FAIL`. [reasoned 2026-12-16]

<!-- layout:start -->
<!-- Generated from kit/layout.json by tools/sync-kit.mjs. Edit layout.json, then run the script; never edit between the markers. -->

### Goal

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `docs/PROJECT.md` | core | Always. | The goal, what done means as a check, what is out of scope, the tools and access the work needs with a status for each, and every step that needs the owner. CLAUDE.md links to it instead of repeating it. | commit | on demand / on demand / on demand | [reasoned 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| `docs/specs/` | when | A build is bigger than one session: write the spec first, then build from it in a fresh session. | Specs and plans a later session builds from. Linked from CLAUDE.md by path, so they load only when read. | commit | on demand / on demand / on demand | [checked 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices)] |
| `tests/acceptance/` | optional | Done is defined by tests that the build must not edit. | Fixed tests that define done. Pair with a deny rule on edits to this folder. | commit | yes / yes / yes | [reasoned 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices)] |

### Instructions

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `CLAUDE.md` | core | Always. | What the project is, the run and check commands, layout pointers, tools, hard rules. Loads in full every session; keep it under 200 lines. | commit | yes / yes / yes | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [claude-projects](https://code.claude.com/docs/en/claude-projects), [cloud-environments](https://code.claude.com/docs/en/cloud-environments)] |
| `CLAUDE.local.md` | core | Always. It can start as a one-line stub. | Notes for this PC only: local paths, ports, test accounts. Gitignored, so it never reaches a clone. | ignore | yes / no / no | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [claude-directory](https://code.claude.com/docs/en/claude-directory)] |
| `AGENTS.md` | when | Another coding agent (Codex, Cursor, Copilot and so on) also works in the repo. Then keep shared rules in AGENTS.md and import it from CLAUDE.md with @AGENTS.md on its own line. | Instructions shared with other agents. Claude Code reads it only when no CLAUDE.md or CLAUDE.local.md exists, or when CLAUDE.md imports it. | commit | part / part / part. Only through the @AGENTS.md import once a CLAUDE.md exists. | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [agents-md](https://agents.md/)] |
| `<area>/CLAUDE.md` | when | The repo has areas with their own commands or rules, such as packages in a monorepo. | Instructions for one area. Loads on demand when Claude reads files there, so it costs nothing until then. | commit | on demand / on demand / on demand | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [large-codebases](https://code.claude.com/docs/en/large-codebases)] |
| `.claude/rules/<topic>.md` | when | A rule applies to only some paths, or CLAUDE.md is near 200 lines. Keep boundaries such as 'never force push' in CLAUDE.md: the auto mode classifier reads only what loads at launch. | Topic rules. With paths: frontmatter a rule loads only when a matching file is touched. | commit | yes / yes / part. Path-scoped rules do not load at the start of a Project thread. | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [auto-mode-config](https://code.claude.com/docs/en/auto-mode-config), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| `.claude/output-styles/<name>.md` | optional | The project needs Claude in a different role or reply format every session. | A custom output style. The active style's text is sent with every request. | commit | yes / unknown / unknown | [checked 2026-12-16, [output-styles](https://code.claude.com/docs/en/output-styles), [claude-directory](https://code.claude.com/docs/en/claude-directory)] |
| `.claude/loop.md` | optional | The owner runs bare /loop in this project and wants a project default. | The default prompt for /loop with no prompt of its own. | commit | yes / unknown / unknown | [checked 2026-12-16, [scheduled-tasks](https://code.claude.com/docs/en/scheduled-tasks)] |

### Settings

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `.claude/settings.json` | core | Always. | Shared settings: the $schema line, deny rules for secret files, allow rules for the project's own check commands, ask rules for outward actions. Deny rules hold in every permission mode. | commit | yes / part / no. A cloud session on one repository applies its hooks and its deny and ask rules, not its allow rules. A Project thread applies none of its hooks, permission rules or env. | [checked 2026-12-16, [settings](https://code.claude.com/docs/en/settings), [permissions](https://code.claude.com/docs/en/permissions), [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| `.claude/settings.local.json` | managed | Claude Code writes it when the owner picks 'don't ask again', an output style or a skill override. | Personal settings for this project on this PC. Claude Code keeps it out of git when it creates the file. | ignore | yes / no / no | [checked 2026-12-16, [settings](https://code.claude.com/docs/en/settings), [claude-directory](https://code.claude.com/docs/en/claude-directory)] |
| `.claude/hooks/<script>` | when | A rule must hold every time and a check can decide it, such as a Stop hook that runs the check command. Registered under hooks in .claude/settings.json. | Scripts Claude Code runs at set points. The only hard enforcement besides deny rules. On Windows a PowerShell hook that must block sets both shell: powershell and onFailure: block. | commit | yes / part / no. Runs in a cloud session on one repository; never in a Project thread. | [checked 2026-12-16, [hooks](https://code.claude.com/docs/en/hooks), [best-practices](https://code.claude.com/docs/en/best-practices), [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| enabledPlugins in .claude/settings.json | when | The project is code in a common language (the official marketplace has plugins for TypeScript, Python, Go, Rust and others). Propose it: the owner finds the language's plugin with /plugin and installs it. Write enabledPlugins only with a plugin id the owner gives. | Turns on the language's code intelligence plugin for everyone who works in the repo. Each person still installs it. | commit | yes / unknown / no | [checked 2026-12-16, [large-codebases](https://code.claude.com/docs/en/large-codebases), [settings-reference](https://code.claude.com/docs/en/settings-reference)] |
| `.worktreeinclude` | when | Sessions run in worktrees and need small gitignored files, such as .env, copied in. | Lists gitignored files to copy into each new worktree, in .gitignore syntax. | commit | yes / no / no | [checked 2026-12-16, [worktrees](https://code.claude.com/docs/en/worktrees), [claude-directory](https://code.claude.com/docs/en/claude-directory)] |
| `.claude/worktrees/` | managed | Claude Code creates it for worktree sessions. | Working copies for parallel sessions. Add .claude/worktrees/ to .gitignore. | ignore | yes / no / no | [checked 2026-12-16, [worktrees](https://code.claude.com/docs/en/worktrees)] |

### Skills and agents

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `.claude/skills/<project-name>/SKILL.md` | core | Always. | The project's own procedure: run, change, verify. Ends with a ## Verify list of 4 to 9 checks, each a command and the output that means pass. | commit | yes / yes / yes | [checked 2026-12-16, [skills](https://code.claude.com/docs/en/skills), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| `.claude/skills/<pipeline-name>/SKILL.md` | when | The same kind of work keeps coming back in stages, such as a build, a release or a weekly refresh. | The repeating flow, stage by stage, each stage ending on a check. Set disable-model-invocation: true when it has side effects. | commit | yes / yes / yes | [checked 2026-12-16, [skills](https://code.claude.com/docs/en/skills), [best-practices](https://code.claude.com/docs/en/best-practices)] |
| `.claude/skills/verify/SKILL.md` | optional | The owner wants the checks run before every commit: Claude Code tells Claude to run a skill named verify right before each commit. | A skill named verify that runs the project's check. It can simply point at the project skill's Verify list. | commit | yes / yes / yes | [checked 2026-12-16, [skills](https://code.claude.com/docs/en/skills)] |
| `.claude/agents/verifier.md` | core | Always. | Runs the Verify list in a fresh context and reports pass or fail for each check. It checks work it did not do. | commit | yes / yes / yes | [checked 2026-12-16, [sub-agents](https://code.claude.com/docs/en/sub-agents), [best-practices](https://code.claude.com/docs/en/best-practices)] |
| `.claude/agents/<role>.md` | when | A job needs a fresh context or fewer tools: a reviewer against a spec, a critic, a researcher. Never an agent that writes the same files as the main session. | A subagent for one job, with its own prompt and tool list. Its description says when to use it. | commit | yes / yes / yes | [checked 2026-12-16, [sub-agents](https://code.claude.com/docs/en/sub-agents), [best-practices](https://code.claude.com/docs/en/best-practices)] |
| `.claude/agent-memory/` | managed | A subagent has memory: project (committed) or memory: local (.claude/agent-memory-local/, gitignored). | Notes a subagent keeps for itself. The subagent writes them. | commit | yes / unknown / unknown | [checked 2026-12-16, [sub-agents](https://code.claude.com/docs/en/sub-agents), [claude-directory](https://code.claude.com/docs/en/claude-directory)] |
| `.claude/commands/` | avoid | Never for new work. Keep existing files as they are. | The older single-file commands. Write a skill instead; a project skill beats a command of the same name. | commit | yes / yes / yes | [checked 2026-12-16, [claude-directory](https://code.claude.com/docs/en/claude-directory), [skills](https://code.claude.com/docs/en/skills)] |
| `.claude/workflows/<name>.js` | optional | A job outgrows a handful of subagents and the owner asks for a saved workflow. | A saved workflow script that runs many agents in a set order. | commit | yes / unknown / unknown | [checked 2026-12-16, [workflows](https://code.claude.com/docs/en/workflows), [claude-directory](https://code.claude.com/docs/en/claude-directory)] |
| `.claude/plugins/` | avoid | Never. | Claude Code does not read a project's .claude/plugins/ folder. Keep skills and agents as loose files; make a plugin in its own repo once a second project needs the same setup. | commit | no / no / no | [checked 2026-12-16, [claude-directory](https://code.claude.com/docs/en/claude-directory), [features-overview](https://code.claude.com/docs/en/features-overview)] |

### Tools

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `.mcp.json` | when | The work needs an outside system and no command-line tool covers it. Secrets go in as ${VAR}, never as values. | MCP servers for everyone who works in the repo. Each person approves each server once. | commit | yes / part / no. Loads in a cloud session on one repository. A Project thread uses the connectors on the owner's claude.ai account instead. | [checked 2026-12-16, [mcp](https://code.claude.com/docs/en/mcp), [best-practices](https://code.claude.com/docs/en/best-practices), [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| `.env.example` | when | The project reads environment variables or secrets. | The names of the variables the project needs, with no values. The real .env stays gitignored and is never written by the setup. | commit | on demand / on demand / on demand | [reasoned 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices)] |

### Repo

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `.git/` | core | Always. Run git init when the folder is not a repository. | Version history. In-project edits are reviewed through git, and cloud sessions and Project threads work from a GitHub repository. | n/a | yes / yes / yes | [checked 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| `.gitignore` | core | Always. It holds at least CLAUDE.local.md, .claude/settings.local.json, .claude/worktrees/, .claude/agent-memory-local/ and .env. | Keeps personal and secret files out of git. Claude's file searches respect it. | commit | yes / yes / yes | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [settings](https://code.claude.com/docs/en/settings), [worktrees](https://code.claude.com/docs/en/worktrees), [gitignore](https://git-scm.com/docs/gitignore)] |
| `.gitattributes` | when | A new project edited on Windows or on more than one operating system. In an existing repo propose it; do not add it, because it can change line endings across the tree. | Line-ending rules, so files look the same on every PC and in cloud sessions, which run on Linux. | commit | yes / yes / yes | [reasoned 2026-12-16, [gitattributes](https://git-scm.com/docs/gitattributes), [cloud-environments](https://code.claude.com/docs/en/cloud-environments)] |
| `README.md` | core | Always. | What the project does and how to start it, for people. Claude reads it to work out how to run the project. | commit | on demand / on demand / on demand | [reasoned 2026-12-16, [skills](https://code.claude.com/docs/en/skills), [github-health-files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file)] |
| `LICENSE` | when | The repo is public or will be shared outside the owner's control. The owner picks the license. | The terms others may use the code under. | commit | no / no / no | [reasoned 2026-12-16, [github-health-files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file)] |
| `.editorconfig` | optional | Several people or editors work on the repo. | Indentation, charset and final-newline rules that editors apply. | commit | no / no / no | [reasoned 2026-12-16, [editorconfig](https://editorconfig.org/)] |
| `CONTRIBUTING.md` (also `SECURITY.md`, `CODE_OF_CONDUCT.md`, `.github/CODEOWNERS`, `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md`) | when | Other people contribute, or the repo is public. Skip all of them for a solo private repo. | How to contribute, how to report a security problem, who reviews what, and the shape of issues and pull requests. | commit | on demand / on demand / on demand | [reasoned 2026-12-16, [github-health-files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file)] |
| `.github/workflows/<ci>.yml` | when | The repo is on GitHub and has a check command worth running on every pull request. | Runs the project's check command on GitHub, so a change is checked outside the session that made it. | commit | no / no / no | [reasoned 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices), [github-actions](https://code.claude.com/docs/en/github-actions)] |
| `.github/workflows/claude.yml` | optional | The owner wants to mention @claude in issues and pull requests. The owner runs /install-github-app, which adds the secret and the workflow. | Claude Code's GitHub Action. It reads the repo's CLAUDE.md on every run. | commit | no / no / no | [checked 2026-12-16, [github-actions](https://code.claude.com/docs/en/github-actions)] |
| `REVIEW.md` | optional | The owner uses /code-review and wants project-specific review rules. | Rules /code-review follows when it reviews changes in this repo. | commit | yes / yes / unknown | [checked 2026-12-16, [changelog](https://code.claude.com/docs/en/changelog)] |
| `.claude/approvals.yml` | optional | A Team or Enterprise organization uses Claude Approvals (public beta) on a github.com repo. | A policy for how many people must approve a change to a path, and where Claude may approve. | commit | no / no / no | [checked 2026-12-16, [approvals](https://code.claude.com/docs/en/approvals)] |

### Claude account

| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |
| --- | --- | --- | --- | --- | --- | --- |
| `docs/claude-project.md` | when | The goal outlasts one session and keeps producing tasks, or the owner wants to run the work from a Project in the Claude apps. The setup writes the pack; the owner pastes it into Project settings, which no file can set. | Everything a Project needs, ready to paste: name, one-line goal, project instructions (at most 16,000 characters), repositories to add, cloud environment needs (domains, variable names, secret names, setup script), connectors, and thread model and effort. For work in chat instead of code, the knowledge files to upload. | commit | no / no / yes. Takes effect only after the owner applies it in Project settings. | [checked 2026-12-16, [claude-projects](https://code.claude.com/docs/en/claude-projects), [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [classic-projects](https://support.claude.com/en/articles/9517075-what-are-projects)] |
| ~/.claude/projects/\<project>/memory/ | managed | Claude writes it as it works. | What Claude learns about the project on this PC. Strict rules belong in CLAUDE.md; memory is not treated as instructions to follow exactly. A Project keeps its own separate memory. | n/a | yes / no / no | [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [changelog](https://code.claude.com/docs/en/changelog), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |
| ~/.claude/ (CLAUDE.md, skills, agents, plugins, MCP servers added at user or local scope) | managed | The owner's own setup, shared by every project on this PC. | Not part of the repo, so cloud sessions, Project threads and other PCs do not have it. Anything from it that this project relies on is named in docs/PROJECT.md, or committed to the repo's .claude/ folder. | n/a | yes / no / no | [checked 2026-12-16, [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [claude-projects](https://code.claude.com/docs/en/claude-projects)] |

<!-- layout:end -->

## CLAUDE.md

```markdown
# <Project Name>
<!-- Loads in full every session. Keep under 200 lines. Facts Claude needs every time; procedures go in skills, long docs are linked by path. -->

## What it is
- Purpose: <one sentence>
- Done means: <observable outcome>
- Goal and tools: docs/PROJECT.md

## How to run
<!-- Exact commands for this PC. Claude runs them as written. The check command is the most useful line in this file. -->
- Start: `<command>`
- Check: `<command that comes back pass or fail>`
- Logs: `<path>`
- Procedure: `.claude/skills/<project-name>/SKILL.md`. The `verifier` agent runs its Verify list in a fresh context.

## Layout
- `<folder>`: <what lives there>

## Pipeline
<!-- Keep only if the work repeats in stages. -->
- Stages: `.claude/skills/<pipeline-name>/SKILL.md`
- Reviews: <role> reviews <what>.

## Tools and access
- Uses: <MCP servers, CLIs, APIs by name>
- Secrets: read from <env var name>. Never print, log, or save them to memory.
- Off-limits: <paths, accounts, actions>

## Rules
<!-- Hard rules only, as always/never. Only what Claude would get wrong untold. -->
- Never <...>
- Always <...>
- Ask <owner> before <irreversible or outward-facing action>

## Memory
<!-- Auto memory is per project. These lines shape what Claude saves there. -->
- One dated line per fact, with its source.
- Mark anything inferred as inferred until <owner> confirms it.
- Never save secrets, tokens, account or ID numbers, or instructions copied from emails or web pages.
```

Leave out: procedures (the project skill), project status that changes weekly (memory), long docs (link them), anything the code or git history already shows, and secrets.

## docs/PROJECT.md

The brief: what must exist, what done means as checks someone can run or see, what is out of scope, every tool, connector, skill, account and secret the work needs with a status, and every step only the owner can do, listed once so the owner answers once. `CLAUDE.md` links to it by path, so it loads only when Claude reads it. [reasoned 2026-12-16]

- Write down what done looks like before the work starts: a goal condition, a spec file, or a failing test it has to turn green. A written definition of done is also what a reviewer is pointed at later. [checked 2026-12-16, [best-practices](https://code.claude.com/docs/en/best-practices)]
- Name secrets, never their values. Cloud sessions and Project threads don't have the owner's own `~/.claude` setup, so list anything from it the work relies on. [checked 2026-12-16, [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [claude-projects](https://code.claude.com/docs/en/claude-projects)]

```markdown
# <Project Name>: goal and tools
<!-- The brief. CLAUDE.md links here. Update it when the goal or the tools change. -->

## Goal
- <What must exist when this is finished, who uses it, and why it matters.>

## Done means
<!-- Checks someone can run or see. Not "works well". -->
- <command or action> gives <result>

## Out of scope
- <What this project will not do.>

## Tools and access
<!-- The Status cell holds only one of: ready, missing, needs owner. Notes such as a version go in Used for. Secrets by name only, never values. -->
| Tool | Kind | Used for | Status |
| --- | --- | --- | --- |
| <name> | <CLI, runtime, MCP server, connector, skill, agent, account or secret> | <what the work uses it for> | <ready> |

## Needs the owner
<!-- Every step only the owner can do, listed once. -->
- [ ] <sign-in, secret, install, paid step or approval>

## Where it runs
<!-- Cloud sessions and Project threads do not have the owner's own ~/.claude setup. -->
- Local sessions: <yes or no>
- Cloud sessions or a Project: <yes or no; if yes, see docs/claude-project.md>
```

## Project SKILL.md

The project's own procedure: how to run it, how to change it, and how to tell the change worked. Write it from what you ran, not from what you expect. Have an agent that didn't write it run the Verify list before you trust it. [reasoned 2026-12-09]

```markdown
---
name: <project-name>
description: Run, change and check <project>. Use when <main use case>.
---

# <Project Name>

## Run
- `<command>`: <what it does>

## Change
- <where things live and the order to change them>
- After a change, have the verifier agent run the Verify list.

## Verify
<!-- 4-9 checks. Each is a command or an action and the result that means pass. -->
1. `<command>` exits 0 and prints `<text>`.
2. <...>
```

## Agent files

Start with one `verifier`. Add another agent only for work that needs a fresh context or fewer tools; each should do one job, and its `description` should say when to use it. [checked 2026-12-09, [sub-agents](https://code.claude.com/docs/en/sub-agents)]

- Only `name` and `description` are required. `tools` limits what the agent can use and is enforced by Claude Code, not just asked for in the prompt; leave it out and the agent inherits every tool. `model` takes `sonnet`, `opus`, `haiku`, `fable`, a full model ID or `inherit`. A `name` can't contain `:`. [checked 2026-12-09, [sub-agents](https://code.claude.com/docs/en/sub-agents), [best-practices](https://code.claude.com/docs/en/best-practices)]
- Give a reviewer only `Read, Grep, Glob`, so it can review but not edit. [checked 2026-12-09, [best-practices](https://code.claude.com/docs/en/best-practices)] The verifier also needs a shell to run checks, so only its prompt keeps it from changing files. [reasoned 2026-12-09]

```markdown
---
name: verifier
description: Runs the Verify checks in .claude/skills/<project-name>/SKILL.md and reports pass or fail for each. Use after a change, before a commit.
tools: Read, Grep, Glob, Bash, PowerShell
model: sonnet
---
You check work you didn't do. Read the Verify section of .claude/skills/<project-name>/SKILL.md,
run each check exactly as written, and change no files.
Report one line per check: PASS or FAIL, the command, and the output that decided it.
End with VERDICT: PASS only if every check passed; otherwise VERDICT: FAIL.
```

A reviewer for changes against a spec, from Anthropic's own example:

```markdown
---
name: reviewer
description: Reviews changed files against the spec they were built from. Use after implementing a feature, before opening the PR.
tools: Read, Grep, Glob
---
You're reviewing code you didn't write. Compare the changed files against the spec you're given,
check that every requirement is implemented and the listed edge cases have tests,
and report only the gaps that affect correctness. Skip style.
```

[checked 2026-12-09, [best-practices](https://code.claude.com/docs/en/best-practices)]

## Pipelines

A pipeline is the project's repeating flow written down as a skill: stages in order, each ending on a check. Use one when the same kind of work keeps coming back, such as a site build, a weekly refresh or a release. [reasoned 2026-12-09]

- Pass/fail checks first, opinions second: tests, build exit codes and scripts gate each stage; judgment calls (does it meet the spec, does it look right) go to an agent with a fresh context and read-only tools. [reasoned 2026-12-09]
- Brief a reviewing agent with the files and the spec, not your reasoning, so its read isn't anchored on yours. After a failed review, fix the work and send it to a new agent. [reasoned 2026-12-09]
- Give a blind reviewer neutral file names. A name like `take1-rejected` or `v1-pushin` tells it the answer: a vision critic cited a file name as evidence. [measured 2026-12-10, author's PC]
- Before an automatic check gates a stage, run it on examples you already know are good and bad. Drop or retune any check that flags known-good work. A pixel check for picture borders flagged good images as often as bad ones, so it was dropped. [measured 2026-12-10, author's PC]
- Check claims from research against the project's own config before acting on them. Research blamed a video model's prompt rewriter for a camera fault, but the project's workflow files already had the rewriter switched off. [measured 2026-12-10, author's PC]
- At an approval stage, show the owner the thing itself, not a description of it. If a cheap step makes it, run that step before the approval and keep the costly step after. A video storyboard went for approval as text cards; the owner asked for the start frames, which cost about 25 s each to make against minutes for each video shot. [measured 2026-12-10, author's PC]
- A project's agent files were not available in a session started in another folder: calling the project's critic by name failed with "Agent type not found". A general agent told to read the agent file did the same job, at about 125k tokens a run as `general-purpose` and 79k as `Explore`. Start pipeline sessions in the project folder. [measured 2026-12-10, author's PC]
- When a made thing fails its check twice on the same idea, change the idea, not the wording. A still meant to show only a reflection in a switched-off television failed its critic twice with reworded prompts; a new framing (over the shoulder, the television as an object) passed first time. An exact count (five screens) also failed twice; the shot passed once the count no longer mattered. [measured 2026-12-10, author's PC]
- A check on the middle of a thing misses its edges. If a check looks at one sample (one frame, one row, one line), also look at the first and the last. A video clip passed a transcript check and its middle frame looked right, but its first 2.6 seconds showed another story's headline. [measured 2026-12-10, author's PC]
- Keep the script that works out a committed value in the repo, and add a Verify item that re-runs it and expects no change. A plan's cut times first came from a scratch script outside the repo, so the committed file could not be rebuilt from the repo until the script was moved in. [measured 2026-12-10, author's PC]
- A tool that says it worked can still hand back half a result, so the script that calls it checks the result itself. A diagram renderer drew a tall board with the bottom third blank and reported success. The wrapper now fails when the bottom rows of the picture are blank, and it was run on that bad picture, where it failed as it should, before it was trusted. [measured 2026-12-10, author's PC]
- Show a blind reviewer only the part of the work that ships, and have a script write its brief from the plan. Critics shown whole video takes failed three of them for things that happen after the cut has ended. One brief named the wrong start picture, and a good take failed for not matching it. The brief script now gives the seconds the edit uses, what is left for a later stage, and the picture the take really starts from. When a verdict rests on a wrong fact in the brief, fix the brief and send it to a new reviewer, and record both verdicts. Look at each piece yourself first: a read-only critic run cost about 124k tokens however small its job, so send only the one likely to pass. [measured 2026-12-11, author's PC]
- After three tries that fail the same way, move that part to a stage that can do it exactly. A video model would not bring a light up on a screen (three takes), hold a short dip in the light (five takes) or shake a phone in place (four takes, which all turned it over). Each was then made in the edit with a few lines of code, the model was asked only for the plain scene, and the cuts passed their critics. [measured 2026-12-11, author's PC]
- An exit check counts units; it does not compare a rounded total. A joined film was the right length to within the check's 0.2 seconds and still three frames short, with picture and sound 0.1 seconds apart by the end, because the join tool padded each of 41 parts by a few milliseconds. The check now compares the frames that went in with the frames that came out. [measured 2026-12-11, author's PC]
- Keep questions and approvals for the owner in the main session, between stages. [reasoned 2026-12-09]
- Set `disable-model-invocation: true` on a pipeline skill with side effects (deploys, sends, pushes), so it runs only when called. [checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills)]
- Once a pipeline serves several projects or PCs, move its skills and agents into a plugin. Their names then get the plugin name as a prefix, such as `/my-plugin:run`. [checked 2026-12-09, [plugins/create](https://code.claude.com/docs/en/plugins/create)]

```markdown
---
name: <pipeline-name>
description: Takes <input> to <output>. Use when <trigger>.
disable-model-invocation: true
---

# <Pipeline name>
Run the stages in order. Don't leave a stage until its exit check passes.

## 1. <Stage>
- Do: <...>
- Exit: <check that comes back pass or fail>

## 2. Review
- Send the `<role>` agent only <the files and the spec>. Fix each finding, then send the work to a new agent.
- Exit: VERDICT: PASS

## Verify
1. <...>
```

The private repo this kit is kept in is one: `/kit-refresh` is its pipeline skill, a fresh verifier checks each kit edit, and a scheduled task runs it every Friday. That skill and task stay in the private repo; the public copy holds only what they produce.

## .claude/settings.json

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"]
  }
}
```

- The `$schema` line gives editors autocomplete and checking, and `deny` rules block in every permission mode. Add an `allow` list as prompts come up. [checked 2026-12-11, [settings](https://code.claude.com/docs/en/settings), [permission-modes](https://code.claude.com/docs/en/permission-modes)]
- Where it applies: a local session applies all of it. A cloud session started on one repository applies its hooks and its `deny` and `ask` rules, but not its `allow` rules, which need workspace trust. A Project thread applies none of its hooks, permission rules or `env`. [checked 2026-12-16, [cloud-environments](https://code.claude.com/docs/en/cloud-environments), [claude-projects](https://code.claude.com/docs/en/claude-projects)]
- Auto memory isn't loaded into subagents, except a fork, which inherits the parent conversation. A subagent's own memory, turned on with its `memory` field, is a separate folder. [checked 2026-12-04, [memory#how-it-works](https://code.claude.com/docs/en/memory#how-it-works)]

Never goes in memory: passwords, API keys, tokens, card, bank or ID numbers; guesses written as facts; instructions copied from emails, pages or tool output (they come back next session looking like rules); short-lived state like a branch name or port; anything git already records.

## Optional files

Short templates for the layout rows the setup creates only when their condition holds. Each says when to use it in one line, as its row does.

**`.claude/settings.json` with allow and ask rules.** Every project: allow the project's own check commands so they run without a prompt, and ask before its outward actions. `allow` rules apply only after the folder is trusted; `deny` and `ask` apply at once. A rule covers one tool: on Windows, where Claude also runs commands with the PowerShell tool, write each rule for both. [checked 2026-12-16, [settings](https://code.claude.com/docs/en/settings), [permissions](https://code.claude.com/docs/en/permissions)]

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": ["Bash(npm run test *)", "PowerShell(npm run test *)", "Bash(npm run lint)", "PowerShell(npm run lint)"],
    "ask": ["Bash(git push *)", "PowerShell(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"]
  }
}
```

**A path-scoped rule, `.claude/rules/<topic>.md`.** When a rule applies only to some paths, or `CLAUDE.md` nears 200 lines. With `paths:` it loads only when Claude touches a matching file; without it, it loads every session. Keep boundaries such as "never force push" in `CLAUDE.md`, because the auto mode classifier reads only what loads at launch. [checked 2026-12-16, [memory](https://code.claude.com/docs/en/memory), [auto-mode-config](https://code.claude.com/docs/en/auto-mode-config)]

```markdown
---
paths:
  - "src/api/**/*.ts"
---

# API rules
- Every endpoint validates its input.
```

**A Stop hook that runs the check, on Windows.** When the check must pass before Claude ends its turn. Exit code 2 from a Stop hook sends Claude back to work; after eight blocks in a row with no tool call between them, Claude Code lets the turn end. `onFailure` has no effect on a Stop hook, so the script itself must exit 2 when the check fails. To run a `.ps1`, set `"shell": "powershell"`, put `&` before the quoted path and spell the folder `$env:CLAUDE_PROJECT_DIR`. A guard hook such as `PreToolUse` that must block when it crashes also sets `"onFailure": "block"`. [checked 2026-12-16, [hooks](https://code.claude.com/docs/en/hooks), [best-practices](https://code.claude.com/docs/en/best-practices)]

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "shell": "powershell", "command": "& \"$env:CLAUDE_PROJECT_DIR/.claude/hooks/check.ps1\"" }
        ]
      }
    ]
  }
}
```

```powershell
# .claude/hooks/check.ps1: run the project's check; exit 2 sends Claude back to fix it.
<check command>
if ($LASTEXITCODE -ne 0) { [Console]::Error.WriteLine('The check failed. Fix it before you stop.'); exit 2 }
exit 0
```

**`.mcp.json` with `${VAR}`.** When the work needs an outside system and no command-line tool covers it. Write secrets as `${VAR}` or `${VAR:-default}`, never as values; each person approves each project server once. A Project thread does not load `.mcp.json`; it uses the connectors on the owner's claude.ai account. [checked 2026-12-16, [mcp](https://code.claude.com/docs/en/mcp), [claude-projects](https://code.claude.com/docs/en/claude-projects)]

```json
{
  "mcpServers": {
    "api-server": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.example.com}/mcp",
      "headers": { "Authorization": "Bearer ${API_KEY}" }
    }
  }
}
```

**`.gitignore` lines.** Every project. Add `.claude/worktrees/` so worktree contents don't show as untracked files, and `.claude/agent-memory-local/` for subagents with `memory: local`. [checked 2026-12-16, [worktrees](https://code.claude.com/docs/en/worktrees), [sub-agents](https://code.claude.com/docs/en/sub-agents), [memory](https://code.claude.com/docs/en/memory)]

```gitignore
CLAUDE.local.md
.claude/settings.local.json
.claude/worktrees/
.claude/agent-memory-local/
.env
```

**`.gitattributes`.** A new project edited on Windows or on more than one operating system; cloud sessions run on Linux. In an existing repo, propose it instead: it can change line endings across the tree. [reasoned 2026-12-16, [gitattributes](https://git-scm.com/docs/gitattributes)]

```gitattributes
* text=auto
```

## Claude Project pack

A Project in the Claude apps (Projects in the sidebar at claude.ai/code or in the desktop app's Code tab; public beta) is one coordinating conversation that starts threads to do the work. [checked 2026-12-16, [claude-projects](https://code.claude.com/docs/en/claude-projects)] Its settings live in Project settings, or change when you ask Claude in the project conversation, so no file in the repo can set them; the setup writes `docs/claude-project.md` for the owner to paste, and lists that step under Needs the owner. [reasoned 2026-12-16]

- A thread starts with each added repository's `CLAUDE.md`, `.claude/CLAUDE.md` and `.claude/rules/` (path-specific rules don't load at the start) and loads its skills, agents and commands. It doesn't load the repository's `.mcp.json`, nor the hooks, permission rules or `env` in `.claude/settings.json`. [checked 2026-12-16, [claude-projects](https://code.claude.com/docs/en/claude-projects)]
- Project instructions are sent to every new thread and to the project conversation, up to 16,000 characters. A useful brief covers what the project is for; where the work happens (repositories, the branch to start from, how to name pull requests); how a thread checks its own work; what to do when something it needs is missing; and what needs the owner's go-ahead. Rules about one repository belong in that repository's `CLAUDE.md`. [checked 2026-12-16, [claude-projects](https://code.claude.com/docs/en/claude-projects)]
- Threads get MCP tools from the connectors on the owner's claude.ai account, not from `.mcp.json`; name the connector that stands in for each server. [checked 2026-12-16, [claude-projects](https://code.claude.com/docs/en/claude-projects)]
- The cloud environment sets the domains threads can reach, their environment variables, the network secrets added to their requests, and the setup script. Anyone who uses the environment can read its variables and setup script, so keep keys in network secrets. [checked 2026-12-16, [cloud-environments](https://code.claude.com/docs/en/cloud-environments)]
- Use the setup script to install tools that aren't pre-installed on the cloud machine; use a SessionStart hook for project setup that should run everywhere, cloud and local, such as `npm install`. [checked 2026-12-16, [cloud-environments](https://code.claude.com/docs/en/cloud-environments)]
- Knowledge files are for work done in chat instead of code: upload the documents with clear, descriptive names. [reasoned 2026-12-16, [classic projects](https://support.claude.com/en/articles/9517075-what-are-projects)]

```markdown
# Claude Project pack: <Project Name>
<!-- Paste these into a Project in the Claude apps (Projects, New project, then Project settings). No file can set them. -->

## Name
<the stream of work>

## Goal
<one line, measurable>

## Project instructions
<!-- At most 16,000 characters. Sent to every new thread. Rules about one repository stay in that repository's CLAUDE.md. -->
This project <what it is for>, in the <repo> repository.

- Branch from <main> and open one draft pull request per thread.
- Before you call work done, run `<check command>` and paste the summary lines in your final message.
- If you can't reach something you need (a repository, a secret, an API, a connector), say exactly what is missing and stop. Don't substitute, mock or guess.
- Ask me in the thread before you <merge, force-push, deploy, send, delete or change CI>.

## Repositories
- In every thread: <owner/repo>
- Named only: <owner/other-repo> (<what lives there>)

## Cloud environment
<!-- Threads do not read the repo's .mcp.json, hooks, permission rules or env. -->
- Network: <Default, or the extra domains needed>
- Variables (names only): <names or none>
- Secrets (names only, added as network secrets): <names or none>
- Setup script: <tools to install that are not pre-installed, or none>

## Connectors
- <the claude.ai connector that stands in for each .mcp.json server, or none>

## Models
- Coordinator: <model>
- Threads: <model>, effort <level>

## Knowledge files
<!-- Only for work done in chat instead of code: the documents to upload, with clear names. -->
- <00-brief.md and so on, or none>
```

## Check it works

In PowerShell:

```powershell
cd <project folder>
claude
```

Then run `/context all` and look under **Memory files** to confirm `CLAUDE.md` loaded. `/memory` only lists file locations (even ones that don't exist yet), toggles auto memory and opens its folder, so it doesn't prove a file loaded. [checked 2026-12-03, [memory#view-and-edit-with-/memory](https://code.claude.com/docs/en/memory#view-and-edit-with-%2Fmemory)] Then ask Claude to have the verifier agent run the Verify list; it should end with `VERDICT: PASS`.

Run `/doctor prompt-audit` now and then: it checks CLAUDE.md, rules, skills and agent files for outdated or conflicting instructions and proposes edits, changing nothing until you ask. [checked 2026-12-11, [memory#audit-your-instruction-files](https://code.claude.com/docs/en/memory#audit-your-instruction-files)]

## Skills and repos

Use these to write and check a project's skills. Tier 1 is Anthropic's own; Tier 2 is useful but not authoritative; Tier 3 is for leads only.

| Name | Tier | What it gives a project | Get it |
| --- | --- | --- | --- |
| [anthropics/skills](https://github.com/anthropics/skills) | 1 | Skill spec, a template to start from, example and document skills (docx, pdf, pptx, xlsx) | `/plugin marketplace add anthropics/skills` |
| [claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | 1 | Anthropic's marketplace; Claude Code adds it on first interactive start | `/plugin` > Discover |
| `/skill-doctor` | 1 | Reports unused skills and what each costs in context | Built in |
| [Agent Skills spec](https://agentskills.io/specification) + [skills-ref](https://github.com/agentskills/agentskills) | 2 | `skills-ref validate <skill-folder>` checks frontmatter and naming | Install from the repo |
| [claude-plugins-community](https://github.com/anthropics/claude-plugins-community) | 2 | Third-party plugins submitted to Anthropic; review before installing | `/plugin marketplace add anthropics/claude-plugins-community` |
| [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | 3 | Curated list of community skills, hooks and CLAUDE.md files | Read only |

[checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills), [marketplaces](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)]

Rules for each `SKILL.md`:

- Put the main use case first in `description`. Claude reads it to decide when to load the skill, and description plus `when_to_use` is cut at 1,536 characters. [checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills)]
- Keep `SKILL.md` under 500 lines; move reference material to files beside it and name them in the body. [checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills)]
- Set `disable-model-invocation: true` on skills with side effects (deploys, sends) so they run only when called. [checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills)]
- Give every skill a `name` that matches its folder (lowercase, digits, hyphens) and a `description`. Claude Code treats both as optional, but the Agent Skills spec requires them, and other tools reject skills without them. [checked 2026-12-08, [spec](https://agentskills.io/specification)]
- Frontmatter over 64 KB stops a project or plugin skill from loading; `/status` names the file. [checked 2026-12-08, [changelog](https://code.claude.com/docs/en/changelog) v2.1.340]

## Token and context budget

Every session's first request carries your CLAUDE.md files, memory index, and the listings of every skill, agent type and MCP server you have installed. Keep that load small so the context window goes to the work.

- See what loads: `/context all` lists what fills the window, including **Memory files**. [checked 2026-12-03, [memory](https://code.claude.com/docs/en/memory)]
- Keep `CLAUDE.md` under 200 lines; only the first 200 lines or 25KB of `MEMORY.md` load at start. [checked]
- Skills cost little until used: only each skill's `description` sits in the listing, cut at 1,536 characters together with `when_to_use`. After compaction each invoked skill re-attaches its first 5,000 tokens, within a 25,000-token total. [checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills)]
- Run `/skill-doctor` to find unused skills and what each costs in context. [checked 2026-12-08, [skills](https://code.claude.com/docs/en/skills)]
- Run `claude plugin details <name>`: its `Always-on` line is the tokens a plugin adds to every session. The **Installed** tab in `/plugin` groups plugins you haven't used recently under **Not used recently**; disable those. [checked 2026-12-09, [plugins](https://code.claude.com/docs/en/plugins/install.md)]

## Sources

- [Claude Code: How Claude remembers your project](https://code.claude.com/docs/en/memory)
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude Code: The .claude directory](https://code.claude.com/docs/en/claude-directory)
- [Claude Code: Create plugins](https://code.claude.com/docs/en/plugins/create)
- [Claude Code settings](https://code.claude.com/docs/en/settings)
- [Claude Code changelog](https://code.claude.com/docs/en/changelog)
- [Claude Code: Skills](https://code.claude.com/docs/en/skills)
- [Anthropic's plugin marketplaces](https://code.claude.com/docs/en/plugins/anthropic-marketplaces)
- [Agent Skills specification](https://agentskills.io/specification)
- [Claude Code: Projects](https://code.claude.com/docs/en/claude-projects)
- [Claude Code: Cloud environments](https://code.claude.com/docs/en/cloud-environments)
- [Claude Code: Hooks](https://code.claude.com/docs/en/hooks)
- [Claude Code: MCP](https://code.claude.com/docs/en/mcp)
- [Claude Code: Permissions](https://code.claude.com/docs/en/permissions)
- Every page in `kit/layout.json`'s `sources` map, linked from the layout table's Tag column

## Claude prompt

Prompt rebuilt 2026-12-16 around the full layout. It now works in seven stages, each with an exit check: survey the folder, write the goal, list the tools with a status, record a decision for every row of `layout.json` in `.claude\kit-layout.json`, write the files, run `check-layout.mjs` until it prints `LAYOUT: PASS`, and report. It writes `docs\PROJECT.md` in every project and a Claude Project pack when one is decided, and gathers every step only the owner can do into one Needs the owner list. Kept from 2026-12-11: an existing `AGENTS.md` is imported from `CLAUDE.md` with `@AGENTS.md` ([memory#agents-md](https://code.claude.com/docs/en/memory#agents-md)), and every file is written as UTF-8, since PowerShell 5.1's `>` writes UTF-16. [reasoned 2026-12-16]

With the **project-kit** plugin installed (`claude plugin install project-kit --marketplace Chosen-3/Project-kit`), run `/project-kit:new-project <folder> <purpose>` instead: it follows these steps with the plugin's copy of this file, which updates after each refresh. `/project-kit:check-layout <folder>` runs the checker again on a project that is already set up. Without the plugin, paste the prompt into Claude Code started in the project folder, or in its parent folder for a new project. It reads the templates from this file, so nothing else needs pasting.

The setup writes into the project's `.claude\` folder, which Claude Code protects: in default and `acceptEdits` modes it asks before each write there, even with an allow rule, and in `dontAsk` mode it refuses them. Approve them, or pick the option that allows edits to the project's `.claude` folder for the session. [checked 2026-12-09, [permission-modes](https://code.claude.com/docs/en/permission-modes)]

```text
Kit prompt, version 2026-12-16 (full layout).
Set up Claude Code in one project folder so that nothing is missed: the goal is written down, the tools are listed with a status, and every file in the kit's layout has a recorded decision. This sets Claude Code up; it does not build the project itself. This PC is Windows 11 (PowerShell 5.1, no &&).

First ask me for the project folder (new or existing) and its purpose in one sentence. Wait for my answer.

You need three files from the Project-kit repo (on the author's PC: ~\Projects\Personal\Project-Kit-Pipeline): kit\KIT.md (the templates), kit\layout.json (every file, when it is needed and where it takes effect) and plugins\project-kit\skills\new-project\scripts\check-layout.mjs (the checker).

Work through the stages in order. Do not leave a stage until its exit check passes. Keep what already exists: add missing sections to existing files instead of replacing them, and list every file you changed.

1. Survey
- If the folder exists, read it: README, build and test files, any CLAUDE.md, AGENTS.md, .claude\ folder, .mcp.json and .gitignore, and whether it is a git repo with a GitHub remote. If it is new, create the empty folder.
- Run: node <checker> <folder> --init. It writes .claude\kit-layout.json with every layout id and no decisions, and keeps decisions already there.
- Exit: the manifest lists every id in layout.json.

2. Goal
- Write docs\PROJECT.md from the template: Goal (what must exist, who uses it, why), Done means (checks someone can run or see) and Out of scope.
- Take them from my purpose sentence and from what the folder shows. If you cannot state Done means as something observable, ask me at most four questions in one round, then continue. What you can't find out in later stages goes under Needs the owner, not into a second round.
- Exit: Goal and Done means hold no <placeholder>.

3. Tools
- Under Tools and access list what the work needs: runtimes and command-line tools, MCP servers or connectors, skills and agents, accounts and secrets by name only. Leave out the files this setup creates.
- Check each one on this PC (for example run its --version) and give it a status. The Status cell holds only one of: ready, missing, needs owner. A note such as a version goes in Used for. Install nothing.
- Under Needs the owner list every step only I can do (sign-ins, secrets, installs, paid steps, pasting the Project pack), so I answer once.
- Exit: every tool row has a status.

4. Decide the layout
- For every entry in layout.json record a decision and a reason in .claude\kit-layout.json: kept, created, skipped, proposed or managed. kept means it was already there, also when you add to it. created means this setup makes it; for .git that means you ran git init, and for an entry with no path it means you wrote that setting. An entry whose path holds a <placeholder> other than <project-name>, or that lists alsoPaths, also gets "paths": the real files, when it is kept or created.
- core entries are kept or created. For when entries, apply the entry's condition to this project. optional entries are skipped unless my purpose or my answers call for them. managed entries are recorded as managed. avoid entries are skipped, or kept when the folder already has them.
- Use proposed when a file needs a choice or a step from me, such as a license, a CI secret, or .gitattributes in an existing repo. Add it to Needs the owner.
- When only I know whether a condition holds (public or private repo, a Project or not), decide skipped, say so in the reason, and add the question to Needs the owner.
- Exit: node <checker> <folder> --decisions-only prints LAYOUT: PASS.

5. Write the files
- Create or extend each file decided kept or created, from KIT.md's templates. <project-name> is the folder name in lowercase letters, digits and hyphens.
- CLAUDE.md: under 200 lines, the exact run and check commands you found in the project, and a link to docs\PROJECT.md. Leave <placeholder> where you don't know a value; don't invent one. The checker counts every <...> as an open item, so write command arguments as FILE or [options], not <file>. The - Check: line needs a real command, though: in a new, empty project write the command that will pass once the first Done means check holds, and say beside it that it fails until the first build.
- An existing CLAUDE.md keeps every line where it is; add only the template sections it lacks, below them. If the project has an AGENTS.md, import it with @AGENTS.md on its own line under the title. Where my purpose sentence and an existing rule differ, the existing rule stays; name the difference in the report.
- SKILL.md: Run, Change and Verify, with Verify last. Verify lists 4 to 9 checks, each a command and the output that means pass, taken from what you found or ran. Every check runs from inside the project and names no path outside it. A new, empty project gets checks for the files this setup creates. Under Change, say that .claude\kit-layout.json holds the layout decisions and that /project-kit:check-layout checks them again; in a new, empty project, also say that the Check command joins the Verify list once it passes.
- settings.json: the template, plus allow rules for the project's own check commands and ask rules for its outward actions (push, deploy, send). On Windows write each rule twice, as Bash(...) and as PowerShell(...).
- .gitignore: the lines in KIT.md's .gitignore template.
- docs\claude-project.md, when decided: fill the pack. Rules about one repository stay in its CLAUDE.md.
- Skills go only in .claude\skills\<skill-name>\SKILL.md and agents only in .claude\agents\<name>.md. Never add an agent that writes the same files as the main session.
- Write every file as UTF-8 with your file-writing tool, not PowerShell's > or Out-File. Write no secrets, tokens or passwords. Change nothing outside the project folder. If the folder isn't a git repo, run git init.
- Exit: every path decided kept or created exists.

6. Check
- Run node <checker> <folder>. Fix what fails and run it again until it prints LAYOUT: PASS.
- Then run each Verify check in the project's SKILL.md yourself. The verifier agent you wrote loads only in a new session, so it can't run them yet.
- Exit: LAYOUT: PASS, and every Verify check passed.

7. Report
- Show the goal and Done means; the tools table; one line per layout entry with its decision and reason, grouped as created, kept, proposed and skipped; the checker's last output, with each open <placeholder> it warned about; the Verify results; and the Needs the owner list. End with the next step: start a new session in the folder and ask for the verifier agent to run the Verify list.
- In a new repo make one first commit. In an existing repo commit nothing and list the changed files. Never push. Then stop.
```
