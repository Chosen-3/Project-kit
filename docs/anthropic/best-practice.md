# Anthropic best practice for setting up a Claude project

**Page read: 2026-12-16** (Claude Code changelog at 2.1.351 that day). Anthropic's docs pages carry no publish date, so the date above is when this kit read each page.

**Re-checked 2026-12-17:** the Claude Code changelog is still at 2.1.351 (dated 2026-12-16), so nothing below has changed. The prompting pages show no date, so a change there could not be ruled out, but nothing on them contradicts this file. Dated items below use the date the source shows.

How to read it: every line ends with its source link. A line marked `[judgement]` is this kit's synthesis, not a source claim. The full notes, with what was not read, are in [research/](research/).

## 1. Four things are called "Project"

1. **A project folder** that Claude Code runs in: `CLAUDE.md`, `.claude/`, `.mcp.json`. This is most of this page.
2. **A Project in the Claude apps (new version, public beta)**: one coordinating chat that starts cloud threads on the repositories you add. A thread reads a repository's `CLAUDE.md`, `.claude/rules/`, skills, agents and commands, but not `.mcp.json`, hooks, permissions or `env` ([claude-projects][S17], read 2026-12-16).
3. **A classic claude.ai project**: chat with uploaded knowledge files ([S1][S2]).
4. **A Console workspace**: API keys and spend ([S21]).

Name, goal, models, instructions (16,000 characters at most), repositories and the cloud environment of a Project in the apps are set in the app. No file in a repo can set them ([S17]).

## 2. Claude Code project setup: what Anthropic says to do

- Write down only what Claude can't find: test/typecheck/lint commands, misleading code, decisions, things corrected twice; don't describe architecture or layout ([best-practices][bp]).
- Keep CLAUDE.md under ~200 lines; `@` imports don't cut cost; move area-specific guidance to path-scoped rules or subdirectory CLAUDE.md ([memory][mem], [large-codebases][lc]).
- Build the setup over time, in this order of triggers: CLAUDE.md → output style → skill → MCP → code-intelligence plugin → subagent → hook → plugin when a second repo needs it ([features-overview][fo]).
- Team procedures as skills; `disable-model-invocation: true` for anything with side effects ([best-practices][bp], [skills][sk]).
- Give Claude a check it can run (tests, `/goal`, a Stop hook exiting 2, `/code-review`, `/verify`); Stop hooks are capped at 8 blocks (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`) ([best-practices][bp]).
- Zero-exception rules belong in hooks (`onFailure: "block"`) or deny rules, which hold in every mode ([best-practices][bp], [permission-modes][pm]). Auto mode's classifier reads only CLAUDE.md content loaded at launch, so put boundaries like "never force push" there, not in path-scoped rules ([auto-mode-config][amc]).
- Deny secret files: `Read(./.env)`, `Read(./.env.local)`, `Read(./secrets/**)` ([best-practices][bp]); deny build output reads in large repos ([large-codebases][lc]).
- Install the language's LSP plugin and enable it in project `enabledPlugins` ([large-codebases][lc]).
- Read-only reviewer subagents with `tools: Read, Grep, Glob`; `model: haiku` for simple ones ([best-practices][bp]).
- Unattended runs: `--bare`, `dontAsk`, `--max-turns`; note `claude -p` without `--bare` runs project hooks and MCP servers even in an untrusted folder ([best-practices][bp], [headless][hl]).
- Parallel work: `.worktreeinclude` for small gitignored files (e.g. `.env`), `worktree.symlinkDirectories` for large ones; gitignore `.claude/worktrees/` ([best-practices][bp], [worktrees][wt]).
- Drop habits that no longer help: IMPORTANT/caps emphasis, "think hard" phrasing, layout descriptions ([best-practices][bp]).
- Audit: `/doctor prompt-audit` (v2.1.283+), `/status`, `/skill-doctor` for unused skills, `/context` ([memory][mem], [skills][sk]).
- Hooks on Windows: `"shell": "powershell"`; write `${CLAUDE_PROJECT_DIR}` or `$env:CLAUDE_PROJECT_DIR`, never bare `$CLAUDE_PROJECT_DIR`; prefer exec form (`args`) for paths ([hooks][hk]). Default hook timeouts: 600 s command/http/mcp_tool, 30 s prompt, 60 s agent ([hooks][hk]).
- `/rewind` doesn't restore files changed only by Bash ([checkpointing][cp]). Windows Bash backslash handling now matches Git Bash (v2.1.340); remove any PreToolUse hook that doubles backslashes (v2.1.341) ([CHANGELOG][cl]).

Hook events (35) ([hooks][hk]): `SessionStart`, `Setup`, `UserPromptSubmit`, `UserPromptExpansion`, `PreSkillShellCommand`, `PreToolUse`, `PermissionRequest`, `PermissionDenied`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Notification`, `MessageDisplay`, `SubagentStart`, `SubagentStop`, `TaskCreated`, `TaskCompleted`, `Stop`, `StopFailure`, `Interrupt`, `TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged`, `WorktreeCreate`, `WorktreeRemove`, `PreCompact`, `PostCompact`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult`, `SessionEnd`. Handler types: `command`, `http`, `mcp_tool`, `prompt`, `agent`. Common fields: `type`, `if` (one permission rule), `timeout`, `statusMessage`, `once`; command adds `command`, `args`, `async`, `asyncRewake`, `shell`, `onFailure`.

Permission modes ([permission-modes][pm]): `default` (alias `manual`), `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`. Built-in default in a terminal is `auto` on v2.1.283+; the built-in `auto` default needs v2.1.233+ on native Windows. Rule syntax: `Tool` or `Tool(specifier)`; Bash/PowerShell `*` wildcards (put `*` after the subcommand); Read/Edit gitignore paths where `//` = absolute, `~/` = home, `/` = settings-source root, bare = cwd ([permissions][perm]).

## 3. Claude Code changes that affect project setup, 2.1.317 → 2.1.351 ([CHANGELOG][cl])

Project-configuration items only:

| Version | Change |
| :- | :- |
| 2.1.351, 2.1.350 | Bug fixes only |
| 2.1.349 | Skills and agents load from trusted `permissions.additionalDirectories` listed in `settings.local.json`; concurrent subagent limit 20 → 64 (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`); MCP event subscriptions (beta) |
| 2.1.348 | `MEMORY.md` no longer presented as strict instructions — put strict rules in CLAUDE.md; `UserPromptSubmit` gets `attachments`; subagents get the new folder's CLAUDE.md after `/cd` |
| 2.1.347 | Breaking: `CLAUDE_CONFIG_DIR` stops `~/.claude` instructions loading; breaking: `Bash(rm *)`-style allow rules no longer cover `xargs` runs; `$N` after capitals stays literal (use `$ARGUMENTS[1]`) |
| 2.1.346 | Auto mode checks edits to scripts run by `PreToolUse`/`PermissionRequest` hooks; `AGENTS.md` loads after `/cd` |
| 2.1.345 | Auto mode ignores approvals from skill/command/agent hooks; hooks get `model` and context window size; resume failed workflows (`p` in `/workflows`); project hooks get correct `$CLAUDE_PROJECT_DIR` after `/cd` |
| 2.1.341 | Sandboxed commands no longer read saved SSH/cloud logins by default; asks before using a worktree of an untrusted repo; Windows: Bash refuses commands whose backslashes a hook doubled |
| 2.1.340 | Frontmatter over 64 KB stops a skill/command/agent loading; Windows Bash backslashes match Git Bash |
| 2.1.339 | Remote Control asks before turning on by default; temp paths use long names on Windows |
| 2.1.337 | Skill "Run in background" in Desktop/cloud; `background: false` keeps it inline |
| 2.1.335 | New `Interrupt` hook event; cloud sessions load plugins/mods in a repo's `.claude/skills` |
| 2.1.334 | `.worktreeinclude` handles non-ASCII names; BOM-prefixed `.mcp.json`/`.lsp.json` read correctly |
| 2.1.333 | Rules/skills/agents with CRLF line endings read unquoted colons/globs correctly |
| 2.1.332 | New `PreSkillShellCommand` hook event; skills from MCP servers (beta) |
| 2.1.331 | `optionalDependencies` in plugin manifests |
| 2.1.330 | A skill's `model` no longer changes subagents/compaction (except `context: fork`) |
| 2.1.328 | `onFailure: "block"` for `mcp_tool` hooks |
| 2.1.327 | `/status` lists broken agent/skill/command/output-style files, ignored permission settings and never-matching hook matchers; `claude mcp add` no longer drops other `.mcp.json` keys; `add-json -` from stdin |
| 2.1.326 | Settings/`.mcp.json` JSON errors give line and column |
| 2.1.325 | Nested `.claude/skills` in `--plugin-dir` plugins don't load from above; read-only git asks in untrusted repos |
| 2.1.323 | `engines["claude-code"]` in `plugin.json`; secret-looking "don't ask again" rules last for the session only; `.mcp.json` approvals match exact name; `subagentStatusLine` removed; plugin `agent` setting deprecated |
| 2.1.321 / 2.1.319 | Nested skill loading narrowed (`~/.claude/plugins`; sandbox on) |
| 2.1.317 | Project `effortLevel` honored in pre-warmed desktop sessions; file-tool `(*)` allow rules treated as bare names before this version ([permissions][perm]) |

## 4. Writing instructions for a Project in the Claude apps

**Anthropic's guidance:**
- Purpose: tone, expertise level, response style, desired outcomes, background context, or a role or industry perspective [S12][S1]. Explaining your reasoning helps [S12]. The prompting docs add that giving the "context or motivation" behind an instruction helps Claude target its answer [S22].
- New-version brief: cover what the project is for; where the work happens (repos, branch, PR naming); how a thread checks its own work; what to do when something is missing; what needs your go-ahead [doc S17].
- Clarity test: "Show your prompt to a colleague with minimal context… If they'd be confused, Claude will be too" [S22].
- Use XML tags when you mix instructions, context and examples [S22].
- **Length:** 16,000 characters maximum in new-version projects [S17]. No classic limit was found. For the analogous `CLAUDE.md`, Anthropic says to stay under about 200 lines, because "Every line is loaded into context on every request", and warns that "outdated instructions are worse than none" [S19]. Apply the same discipline here [judgement].

**What goes where:**

| Put it in… | When | Source |
|---|---|---|
| Account "Instructions for Claude" | Preferences that apply to every chat | [doc S9] |
| Project instructions | Context, workflow rules, requirements and role for this project's chats | [doc S9][S17] |
| Project knowledge / files | Reference material Claude should read: specs, data, brand guides | [doc S2][S12] |
| Chat upload (not knowledge) | One-off content | [doc S12] |
| Project memory | Decisions, pitfalls and corrections learned during the work; ask Claude to "remember" them | [doc S17] |
| Repo `CLAUDE.md` | Rules about one repository, such as build commands | [doc S17] |
| Skill | Repeatable procedures across projects ("Use Skills for repeatable procedures you want applied automatically") | [doc S11] |
| Not in the name or description | Claude can't see them | [doc S2] |

**Template** [judgement; structure follows S17 and S22]:

```text
<purpose>
This project exists to <goal, measurable>. Audience/stakeholder: <who>. Done means: <acceptance criteria>.
</purpose>

<context>
Key documents in project knowledge: 00-brief.md (goal, scope), 10-spec.md (requirements), 20-decisions.md (decision log). Read 00-brief.md first; cite the file you rely on.
Repos (new-version only): <repo> on branch <main>; other code lives in <repo-b>, <repo-c>.
</context>

<rules>
- Tone/format: <e.g., plain, concise; tables for comparisons>.
- Verify before "done": <e.g., run `make test` and paste the summary; or quote the source passage>.
- If something you need is missing (file, access, secret, connector), say exactly what and stop. Do not guess or mock.
- Ask me before: <merge, force-push, send, delete, spend, change CI>.
</rules>

<out_of_scope>
<things not to touch>
</out_of_scope>
```

## 5. How a Project in the Claude apps relates to a Claude Code repo

**Facts:**
- New-version project threads load each added repo's `CLAUDE.md`, `.claude/rules/`, skills, agents and commands, but not `.mcp.json`, hooks, permissions or `env` [S17].
- "Put instructions about a repository in its `CLAUDE.md`, and notes about the project in project memory" [doc S17].
- Project memory is separate from local Claude Code auto memory [S17].
- Classic projects can sync a branch's files through the GitHub integration, refreshed manually with the **Sync** icon [S6]. Unified Claude doesn't support "Add from GitHub" in chat [S14].
- Claude.ai skills and plugins sync to Claude Code sessions signed in to the same account (2026-09-17) [S23-sync].
- Claude Code reads `AGENTS.md` when there is no `CLAUDE.md` (2026-09-18) [S23-agents].
- Claude Code usage can be attributed to a project with `attributionProject` [S16].

**Recommended split** [judgement]:
- **The repo is the source of truth for code rules:** `CLAUDE.md` (under about 200 lines [S19]), `.claude/skills/<name>/SKILL.md`, `.claude/rules/`, `docs/` (spec, ADRs). Hooks, permissions and `.mcp.json` work only locally or in Remote-Control threads [S17].
- **The project holds cross-repo and non-code context:** goal, instructions (branch, PR and verification policy), stakeholder documents and project memory.
- **One-way mirror:** keep `docs/brief.md` and `docs/decisions.md` in the repo, and upload or GitHub-sync them into a classic project. Re-sync after each merge to main. Don't edit them inside the project.
- **For code work, prefer a new-version project with the repo added** over a classic project with GitHub sync. Threads get the real repo plus `CLAUDE.md`, and no manual sync is needed.
- **Avoid duplicating rules:** when a rule exists in both `CLAUDE.md` and the project instructions, keep it in `CLAUDE.md` and point to it from the instructions.
- On Enterprise, set `attributionProject` in the repo's `.claude/settings.json` so Claude Code spend lands on the same project tag [S16].

## 6. Updates to Projects since 2026-09-01 (dated, one line each)

- 2026-09-16 — Cowork and chat begin merging into one Claude (Pro/Max/Ultra first) [S23-unify].
- 2026-09-16 — Team members can publish skills and plugins to the organization library (Enterprise from 09-18) [S23-publib].
- 2026-09-17 — Redesigned (new-version) Projects launch in beta in Claude Code [S20][S23-proj].
- 2026-09-17 — claude.ai skills and plugins sync to Claude Code [S23-sync].
- 2026-09-18 — Claude Code reads AGENTS.md when there is no CLAUDE.md [S23-agents].
- 2026-10-08 — Unified Claude enters beta for Team and Enterprise admins [S23-uebeta].
- 2026-10-23 — Unified Claude is generally available for Enterprise [S23-uega].
- 2026-10-30 — Date shown on the RAG-for-projects Help Center article [S4].
- 2026-10-31 — Memory starts on by default for Team/Enterprise organizations created from this date [S8].
- 2026-11-06 — Project tags (Enterprise beta) report spend by cost code [S23-tags].
- 2026-11-12 — Unified Claude available on Team plans [S23-uteam].
- 2026-11-13 — Share project threads by link (Pro/Max beta) [S23-share].
- 2026-11-16 — Unified Claude on by default for Enterprise [S23-uent].
- 2026-11-17 — Desktop: project file exports can hold up to 20 GB; fix for "Merge into existing" leaving memory behind [S24].
- 2026-11-20 — One Plugins page replaces the Skills, Connectors and Plugins tabs (Free/Pro/Max/Ultra) [S23-plugins].
- 2026-11-24 — MCP servers can deliver skills (beta; admin opt-in on Team/Enterprise) [S23-mcpskills].
- 2026-11-30 — New Projects in beta on Team and Enterprise [S23-te].
- 2026-12-01 — Chat and Cowork unified default-on for Team unless kept disabled [S15].
- 2026-12-08 — Desktop on third-party clouds: `projectCoordinatorEnabled`, `usageTags` for Cowork projects [S24]; usage by Cowork project tag [S23-p3].
- 2026-12-08 — Search and reference chats on by default for Team/Enterprise organizations created from this date [S8].
- 2026-12-10 — Admin API for project tags (beta) [S23-p3].
- 2026-12-10 — Desktop fix: archiving a Cowork project no longer deletes its name, instructions and folders [S24].
- 2026-12-11 — Tags on chats, sessions and Cowork tasks (Enterprise beta) [S23-p2].
- 2026-12-14 — Users can move their own chats into private projects (beta, Pro/Max/Ultra) [S23-move].
- 2026-12-14 — Claude Design built into conversations; standalone site closed [S23].
- 2026-12-17 (scheduled) — New Projects starts turning on by default for eligible Team organizations [S15].

## Sources for sections 4 to 6 (keys S1 to S24)

| Key | URL | Date shown |
|---|---|---|
| S1 | https://support.claude.com/en/articles/9517075-what-are-projects | "Updated over a week ago" |
| S2 | https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects | "Updated this week" |
| S3 | https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing | "Updated over a week ago" |
| S4 | https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects | 2026-10-30 |
| S5 | https://support.claude.com/en/articles/8241126-upload-files-to-claude | "Updated over a week ago" |
| S6 | https://support.claude.com/en/articles/10167454-use-the-github-integration | "Updated over 2 weeks ago" |
| S7 | https://support.claude.com/en/articles/10166901-use-google-workspace-connectors | "Updated yesterday" |
| S8 | https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context | "Updated yesterday" |
| S9 | https://support.claude.com/en/articles/10185728-use-claude-s-personalization-features | "Updated this week" |
| S10 | https://support.claude.com/en/articles/12512180-use-skills-in-claude | "Updated this week" |
| S11 | https://academy.claude.com/tutorials/teach-claude-your-way-of-working-using-skills | none |
| S12 | https://academy.claude.com/tutorials/intro-to-projects | none |
| S13 | https://support.claude.com/en/articles/14116274-organize-your-tasks-with-projects-in-claude-cowork | "Updated this week" |
| S14 | https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude | "Updated this week" |
| S15 | https://support.claude.com/en/articles/18672918-turn-on-the-new-version-of-projects-for-your-team-or-enterprise-organization | "Updated over 2 weeks ago" |
| S16 | https://support.claude.com/en/articles/18251257-track-spend-by-cost-code-with-project-tags | "Updated this week" |
| S17 | https://code.claude.com/docs/en/claude-projects.md | none |
| S18 | https://code.claude.com/docs/en/desktop.md | none |
| S19 | https://support.claude.com/en/articles/14553240-give-claude-context-claude-md-and-better-prompts | 2026-04-15 |
| S20 | https://claude.com/blog/projects-redesigned | 2026-09-17 |
| S21 | https://platform.claude.com/docs/en/manage-claude/workspaces | none |
| S22 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices | none |
| S23 | https://claude.com/changelog (pages 1–12; filter `?feature=projects`, `?feature=memory`) | per entry |
| S24 | https://claude.com/docs/cowork/changelog | per release |

Changelog entry URLs (prefix `https://claude.com/changelog/`): S23-unify `cowork-and-chat-are-one-claude`; S23-publib `publish-to-organization-library`; S23-proj `claude-code-projects-redesigned-beta`; S23-sync `claude-code-syncs-skills-and-plugins`; S23-agents `claude-code-reads-agents-md`; S23-uebeta `unified-claude-enterprise-beta`; S23-uega `unified-claude-enterprise-generally-available`; S23-tags `project-tags`; S23-uteam `unified-claude-team-plans`; S23-share `share-threads-by-link`; S23-uent `unified-claude-on-by-default-enterprise`; S23-plugins `plugins-page`; S23-mcpskills `mcp-servers-now-deliver-skills`; S23-te `claude-projects-beta-team-enterprise`; S23-p3 `usage-tags-desktop-third-party-clouds-beta` and `project-tags-admin-api-beta`; S23-p2 (chat tags; no slug shown, changelog page 2); S23-move `move-chats-into-projects`.

[S1]: https://support.claude.com/en/articles/9517075-what-are-projects
[S2]: https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects
[S3]: https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing
[S4]: https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects
[S5]: https://support.claude.com/en/articles/8241126-upload-files-to-claude
[S6]: https://support.claude.com/en/articles/10167454-use-the-github-integration
[S7]: https://support.claude.com/en/articles/10166901-use-google-workspace-connectors
[S8]: https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context
[S9]: https://support.claude.com/en/articles/10185728-use-claude-s-personalization-features
[S10]: https://support.claude.com/en/articles/12512180-use-skills-in-claude
[S11]: https://academy.claude.com/tutorials/teach-claude-your-way-of-working-using-skills
[S12]: https://academy.claude.com/tutorials/intro-to-projects
[S13]: https://support.claude.com/en/articles/14116274-organize-your-tasks-with-projects-in-claude-cowork
[S14]: https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude
[S15]: https://support.claude.com/en/articles/18672918-turn-on-the-new-version-of-projects-for-your-team-or-enterprise-organization
[S16]: https://support.claude.com/en/articles/18251257-track-spend-by-cost-code-with-project-tags
[S17]: https://code.claude.com/docs/en/claude-projects.md
[S18]: https://code.claude.com/docs/en/desktop.md
[S19]: https://support.claude.com/en/articles/14553240-give-claude-context-claude-md-and-better-prompts
[S20]: https://claude.com/blog/projects-redesigned
[S21]: https://platform.claude.com/docs/en/manage-claude/workspaces
[S22]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
[S23]: https://claude.com/changelog
[S24]: https://claude.com/docs/cowork/changelog
[S23-unify]: https://claude.com/changelog/cowork-and-chat-are-one-claude
[S23-publib]: https://claude.com/changelog/publish-to-organization-library
[S23-proj]: https://claude.com/changelog/claude-code-projects-redesigned-beta
[S23-sync]: https://claude.com/changelog/claude-code-syncs-skills-and-plugins
[S23-agents]: https://claude.com/changelog/claude-code-reads-agents-md
[S23-uebeta]: https://claude.com/changelog/unified-claude-enterprise-beta
[S23-uega]: https://claude.com/changelog/unified-claude-enterprise-generally-available
[S23-tags]: https://claude.com/changelog/project-tags
[S23-uteam]: https://claude.com/changelog/unified-claude-team-plans
[S23-share]: https://claude.com/changelog/share-threads-by-link
[S23-uent]: https://claude.com/changelog/unified-claude-on-by-default-enterprise
[S23-plugins]: https://claude.com/changelog/plugins-page
[S23-mcpskills]: https://claude.com/changelog/mcp-servers-now-deliver-skills
[S23-te]: https://claude.com/changelog/claude-projects-beta-team-enterprise
[S23-p3]: https://claude.com/changelog/project-tags-admin-api-beta
[S23-p2]: https://claude.com/changelog?page=2
[S23-move]: https://claude.com/changelog/move-chats-into-projects

[mem]: https://code.claude.com/docs/en/memory.md
[fo]: https://code.claude.com/docs/en/features-overview.md
[bp]: https://code.claude.com/docs/en/best-practices.md
[lc]: https://code.claude.com/docs/en/large-codebases.md
[sk]: https://code.claude.com/docs/en/skills.md
[hk]: https://code.claude.com/docs/en/hooks.md
[perm]: https://code.claude.com/docs/en/permissions.md
[pm]: https://code.claude.com/docs/en/permission-modes.md
[amc]: https://code.claude.com/docs/en/auto-mode-config.md
[wt]: https://code.claude.com/docs/en/worktrees.md
[hl]: https://code.claude.com/docs/en/headless.md
[cp]: https://code.claude.com/docs/en/checkpointing.md
[cl]: https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md
[S1]: https://support.claude.com/en/articles/9517075-what-are-projects
[S2]: https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects
[S3]: https://support.claude.com/en/articles/9519189-manage-project-visibility-and-sharing
[S4]: https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects
[S5]: https://support.claude.com/en/articles/8241126-upload-files-to-claude
[S6]: https://support.claude.com/en/articles/10167454-use-the-github-integration
[S7]: https://support.claude.com/en/articles/10166901-use-google-workspace-connectors
[S8]: https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context
[S9]: https://support.claude.com/en/articles/10185728-use-claude-s-personalization-features
[S10]: https://support.claude.com/en/articles/12512180-use-skills-in-claude
[S11]: https://academy.claude.com/tutorials/teach-claude-your-way-of-working-using-skills
[S12]: https://academy.claude.com/tutorials/intro-to-projects
[S13]: https://support.claude.com/en/articles/14116274-organize-your-tasks-with-projects-in-claude-cowork
[S14]: https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude
[S15]: https://support.claude.com/en/articles/18672918-turn-on-the-new-version-of-projects-for-your-team-or-enterprise-organization
[S16]: https://support.claude.com/en/articles/18251257-track-spend-by-cost-code-with-project-tags
[S17]: https://code.claude.com/docs/en/claude-projects.md
[S18]: https://code.claude.com/docs/en/desktop.md
[S19]: https://support.claude.com/en/articles/14553240-give-claude-context-claude-md-and-better-prompts
[S20]: https://claude.com/blog/projects-redesigned
[S21]: https://platform.claude.com/docs/en/manage-claude/workspaces
[S22]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
[S23]: https://claude.com/changelog
[S24]: https://claude.com/docs/cowork/changelog
[S23-unify]: https://claude.com/changelog/cowork-and-chat-are-one-claude
[S23-publib]: https://claude.com/changelog/publish-to-organization-library
[S23-proj]: https://claude.com/changelog/claude-code-projects-redesigned-beta
[S23-sync]: https://claude.com/changelog/claude-code-syncs-skills-and-plugins
[S23-agents]: https://claude.com/changelog/claude-code-reads-agents-md
[S23-uebeta]: https://claude.com/changelog/unified-claude-enterprise-beta
[S23-uega]: https://claude.com/changelog/unified-claude-enterprise-generally-available
[S23-tags]: https://claude.com/changelog/project-tags
[S23-uteam]: https://claude.com/changelog/unified-claude-team-plans
[S23-share]: https://claude.com/changelog/share-threads-by-link
[S23-uent]: https://claude.com/changelog/unified-claude-on-by-default-enterprise
[S23-plugins]: https://claude.com/changelog/plugins-page
[S23-mcpskills]: https://claude.com/changelog/mcp-servers-now-deliver-skills
[S23-te]: https://claude.com/changelog/claude-projects-beta-team-enterprise
[S23-p3]: https://claude.com/changelog/project-tags-admin-api-beta
[S23-p2]: https://claude.com/changelog?page=2
[S23-move]: https://claude.com/changelog/move-chats-into-projects
