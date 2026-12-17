# Claude "Projects": features, settings, recommended configuration (as of 2026-12-16)

Read from live pages on 2026-12-16. Each factual line cites a source key such as [S1]; the keys are links, and the list at the end gives each URL and the date the page shows. Many Help Center pages show only "Updated this week" or "over a week ago", with no calendar date; the list says so where that is the case. Tags: `[doc]` means Anthropic recommends it; `[judgement]` means it is my recommendation, built from the documented facts. No third-party guides were used.

**The word "project" names four different things at Anthropic. Keep them apart:**

| Name | Where | What it is |
|---|---|---|
| A1. Classic project | claude.ai chat, Desktop, mobile | A workspace with instructions, a knowledge base, chats and memory [S1][S2] |
| A2/B1. New-version project (beta, "Project coordinator") | claude.ai/code, Desktop Code tab, mobile; also created from chat or Cowork | One coordinating conversation that runs parallel cloud "threads" with shared instructions, memory, repos and files [S17][S20] |
| B2. Cowork project | Claude Desktop Cowork (now part of unified Claude) | A classic-style project with a local folder, instructions, memory and scheduled tasks [S13] |
| C. Console workspace / project tags | platform.claude.com; Enterprise admin | Workspaces group API keys, limits and usage [S21]. Project tags are Enterprise cost codes attached to claude.ai projects [S16] |

---

## A. Projects in the Claude apps (claude.ai web, Desktop, mobile)

### A.0 Which version you get

- There are two versions. The **new version (beta)** is one conversation that splits work into parallel cloud threads. The rest of the Help Center article covers **classic** [S1].
- The new version is rolling out on Pro, Max and Ultra in chat, Cowork and Claude Code, with a waitlist. On Team and Enterprise it is in beta, and owners decide whether it is on [S1].
- Some existing Pro/Max/Ultra projects are being moved to the new version. "Nothing is lost or deleted in the move." If you used a project in the last 30 days, Anthropic emails you before moving it [S1].
- On Team/Enterprise, existing projects stay classic unless their creator upgrades them [S1].
- A "Project coordinator" toggle in the New project dialog decides which you get: on means new version, off means classic [S2][S17].
- **New-version projects can't be shared with other members** [S1][S2][S3]. **A new-version project belongs to one user** [S17].
- In the unified Chat+Cowork experience, "Add from GitHub" is not supported [S14].

### A.1 Classic project: every setting and field

| Setting / field | What it does | Limits / facts | Recommended configuration |
|---|---|---|---|
| **Name** | Shown in the project list | Claude can't see it [S2] | Use a short, specific noun phrase, for example `Acme-Billing-API` or `2027 Grant Application`. Because Claude can't read it, don't put context here [judgement] |
| **Description** | Shown in the list | Claude can't see it [S2] | One line for humans. Put the goal Claude needs in the instructions, not here [judgement] |
| **Visibility** (Team/Enterprise) | Private (invited only) or shared with the organization [S2][S3] | Admins can turn off sharing or public projects. Turning public off makes existing public projects private [S1][S3] | Private by default. Make it public only when it is a team reference with no sensitive files [judgement] |
| **Members and permission** | Can view (see and chat) or Can edit (change instructions, knowledge, members, tags) [S2][S3] | Bulk-add by pasting emails. Recipients find it in "Shared with you". On Enterprise, groups (beta) can be granted access; changes apply within about 5 minutes [S3] | Give Can edit only to people who maintain the instructions and knowledge; everyone else Can view. On Enterprise, use groups for standing teams [judgement; groups behaviour per S3] |
| **Chat sharing** | Chats inside a project stay private unless shared one by one. A share is a snapshot; you must press **Update** to add newer messages [S3] | — | Share specific chats only. Never assume sharing the project shares its chats [doc S3] |
| **Project tags** (Enterprise, beta) | Cost-code tags for spend reporting [S2][S16] | Up to 16 tags per project, one value each. Values up to 256 characters. Names are lowercase, have no spaces and can't be renamed. Tags and values are visible to the whole org [S16] | Set required tags before work starts, because earlier spend is never tagged [doc S16]. Keep sensitive text out of tags [doc S2][S16] |
| **Project instructions** | "Set project instructions" applies to every chat in the project [S2] | No length limit found for classic projects. They work alongside your account "Instructions for Claude" and your selected style [S12][S9] | See section 2 [doc/judgement] |
| **Project knowledge** | Files in the right-hand panel; Claude uses them in every chat of the project [S2] | 30 MB per file. The number of files is "unlimited, but total content must fit within Claude's context window". Text is extracted from files, except multimodal PDFs [S5]. Above that ceiling, RAG applies (next row) | See section 3 [doc/judgement] |
| **RAG mode** (paid plans) | Turns on automatically as knowledge nears the context limit and raises capacity "up to 10x". A project knowledge search tool then retrieves passages [S4][S1] | There is no toggle. A visual indicator shows when it is on. It can switch back if knowledge shrinks [S4] | Upload all relevant files up front, give them clear descriptive filenames, group related documents in one project, and name a document in your question to focus the search [doc S4] |
| **GitHub in knowledge** | "+" > GitHub, then pick files and folders. **Sync** refreshes; **Configure files** changes the selection [S6] | Syncs one branch's files only, with no commits or PRs. The repo "must fit within Claude's context window" [S6] | Start small, pick core files only, and re-sync before each new analysis [doc S6] |
| **Google Drive in knowledge** | "+" > Drive, then search or paste a URL [S7] | **Private projects only**; it is disabled in shared projects. Google Docs sync, but in large projects changes "can take a few hours to show". Docs give text only, with no images [S7] | Use Drive for living documents in private projects. For shared projects, upload a frozen export [judgement, from S7] |
| **Memory** | Each project has its own memory. In a project, Claude uses that memory plus your memory from chats outside projects, never another project's [S2][S8] | On by default for Free, Pro, Max and Ultra. Team/Enterprise owners control it, and it starts on for organizations created on or after 2026-10-31 [S8]. Memory is deleted with the project. "Reset memory" deletes project memories too [S8] | Client or sensitive work: turn **off "Use account memory"** on the project's Memory panel to keep it fully separate [doc S2][S13]. Personal projects: leave it on [judgement] |
| **Per-chat memory off** | "+" menu > Memory off before the first message. That chat neither reads nor writes project memory [S2] | Can't be changed after the chat starts [S8] | Use it for one-off or exploratory chats you don't want learned from [judgement] |
| **Chat search** | Inside a project, search covers only that project's chats [S8] | Paid plans [S8] | — |
| **Move chat into project** | Chat "···" > Add to project [S2]. New: users can move their own chats into private projects (beta, Pro/Max/Ultra, 2026-12-14) [S23-move] | — | Move a stray chat in when it turns out to belong to the work, so that its context sits with the project [judgement] |
| **Pin** | Pinned projects appear in the left panel [S2] | No "star" feature appears in the current Help Center article [S2]. The older Academy tutorial still says "star" [S12] | Pin the 3–5 projects you are actively working in [judgement] |
| **Archive** | Hides the project and keeps chats, members and permissions [S2][S3] | Archived projects can't be deleted until you unarchive them [S2] | Archive finished work. Don't delete it [doc S2] |
| **Delete** | Permanent: removes chats, files and instructions [S2] | Can't be undone [S2] | Avoid. Archive instead [doc S2] |
| **Model / style per project** | **Not found.** No per-project model or style setting is documented for classic projects. Instructions combine with your selected style [S12] | — | Choose the model per chat [judgement] |
| **Skills** | Skills are account-level, not per-project: "each person uploads skills to their own account". They need code execution [S10]. A skill you create works in regular chats and inside Projects [S11] | Free and all paid plans [S10]. Team/Enterprise: shared skills are view-only [S10] | Put repeatable procedures in a skill and project context in the project; use both together [doc S11] |
| **Connectors** | No per-project connector setting is documented for classic projects. Connectors are account-level [S13 doesn't list them; S17 for new version] | — | Enable connectors per chat, as each task needs them [judgement] |
| **Artifacts** | **Not verified** for project-specific behaviour. Shared chat snapshots include artifacts [S3] | — | — |

**Plans:** Projects are available on all plans. Free accounts can create at most 5 [S1][S2]. RAG is paid-plan only [S4]. Sharing is Team/Enterprise only [S3].

### A.2 New-version project (beta): settings

These are set at claude.ai/code or in the Desktop Code tab, not in `settings.json` [S17]. The full list is in section B1, because the same object is used there.

---

## B. Projects in Cowork and in the Desktop Code tab

### B1. New-version project ("Project coordinator") in claude.ai/code and the Desktop Code tab

**What it is:** "one ongoing conversation where Claude coordinates a stream of related work". Each task becomes a thread; threads run in parallel as cloud sessions, or on your own computer through Remote Control [S17]. Launched 2026-09-17 [S20].

**Plans:** public beta on Pro, Max, Ultra (gradual, with a waitlist), Team, and Enterprise seats other than Lite [S17]. It isn't available in the CLI, VS Code or JetBrains [S17]. It isn't available to organizations with HIPAA, ZDR, CMEK, some custom retention settings, or a third-party provider such as Bedrock [S17][S15].

**Org enablement (Team/Enterprise):** in this order: **Cloud sessions** (Org settings > Claude Code), then **Chat and Cowork unified** (Org settings > Capabilities), then **Project coordinator** (Org settings > Projects) [S17]. Remote Control is needed for local threads and is off by default [S15]. On Team plans, Projects starts turning on by default on **2026-12-17** unless an owner clicks "Keep disabled" [S15]. A changelog search snippet gave 2026-12-09 instead; S15 is the more specific page.

**What a cloud thread starts with** [S17]:
- the project's instructions and memory (`MEMORY.md` index), repositories and files;
- each repo's `CLAUDE.md`, `.claude/CLAUDE.md` and `.claude/rules/`, plus its skills, agents and commands under `.claude/`;
- **not** the repo's `.mcp.json`, nor the hooks, permission rules or `env` in `.claude/settings.json`;
- your claude.ai connectors (as network access allows), skills and plugins enabled on your claude.ai account, and a cloud environment.

**Settings reference** (Project settings > section) [S17]:

| Setting | Section | Limits / facts | Recommended configuration |
|---|---|---|---|
| Name and icon | General | — | Name it after the stream of work, for example `Payments API latency` [judgement, pattern from S17] |
| Initial goal ("What do you want to work on?") | Memory | One line; Claude works toward it [S17] | A measurable one-liner, for example "Hold p95 API latency under 200 ms" [doc S17] |
| Context: repos, files, folders, Drive folders | New-project dialog / Environment / Context tab | Uploads: up to 1,000 files and 2 GB at a time, with one file up to 480 MB. At most 10 folders plus Drive folders. Hidden files and `node_modules` are skipped. Uploads are copies; re-upload and choose **Replace** to update one [S17] | Add the one or two repos that nearly every task touches. Name the others in the instructions [doc S17] |
| Coordinator model | General | — | Strongest model for routing quality [judgement] |
| Threads model + effort | General | Ask in a task to override the model for that task [S17] | Check before the first batch [doc S17]. Use a smaller model or lower effort for routine work, to save usage [doc S17] |
| Project instructions | General | Up to **16,000 characters**; sent to each new thread and to the coordinator [S17] | Write before sending work (template in section 2) [doc S17] |
| Repositories in every thread | Environment | A thread can add another repo to itself; that repo's `CLAUDE.md` then isn't loaded at thread start [S17] | Keep the list minimal [doc S17] |
| Cloud environment | Environment | Sets network access, environment variables, network secrets and the setup script [S17] | Change the environment rather than the project for registries, secrets or tools [doc S17] |
| Folders Claude can use without asking | Environment | For local threads [S17] | Leave empty; approve each time [judgement] |
| Memory | Memory | Files; you can delete any except `MEMORY.md`. Needs claude.ai memory on [S17] | When you correct a thread, tell Claude to remember the correction [doc S17] |
| Usage | Usage | Token use by thread [S17] | Review weekly [judgement] |
| Continue threads automatically when usage limits reset | General | On by default [S17] | Turn it **off** if you want to review before more usage is spent [judgement] |
| Restart Claude / Pause | Advanced | Pause stops the conversation, threads and scheduled runs [S17] | — |
| Archive / Delete | Sidebar menu | Archive stops threads and scheduled tasks. Delete removes threads, memory and files permanently; GitHub branches and PRs stay [S17] | Archive; delete only on purpose [judgement] |
| Notifications | Project sidebar menu (Desktop) | Defaults: a Claude post, an error, or input needed [S17] | Keep the defaults [judgement] |
| Thread sharing by link | Thread menu | Pro/Max beta, read-only, signed-in viewers, no attachments (2026-11-13) [S23-share] | Share only threads without secrets [judgement] |

**Coordination preferences**, set by talking to the coordinator: "Propose threads and wait for my go-ahead", "Run at most two threads at a time", "Don't open a pull request until I've seen the plan" [S17]. These are saved to project memory and are "not enforced settings". Put them in the instructions when they must apply exactly [doc S17].

**First batch** [doc S17]: (1) write the instructions; (2) send one small real task and inspect the result; (3) check the thread model and effort; (4) ask Claude to propose threads and run only a few at a time until the results look right.

**Default thread behaviour** [S17]: each thread branches from the default branch, opens a PR when asked or for a concrete fix, then watches the PR with auto-fix on. Change any of this in the instructions.

**Limits** [S17]: you can't move a thread between projects or merge projects. A paused sandbox can lose uncommitted work, so ask threads to commit and push work in progress. A project uses your plan faster than a single session.

**Classic upgrade** [S15][S17]: optional, one project at a time, by the creator. The original is archived and restorable, and `UPGRADE-NOTES.md` lists anything skipped. Shared projects, some with scheduled tasks or local folders, and upgrades started from mobile can't be upgraded. Data exports don't include new-version projects yet [S15].

### B2. Cowork projects (classic style, in Desktop Cowork and unified Claude)

- **What:** workspaces with their own files, context, instructions and memory; "Projects work the same way in Cowork and in Claude" [S13].
- **Create:** from scratch (new folder), import from a chat project (one at a time), or use an existing folder [S13].
- **Settings:** Instructions; Scheduled tasks (recurring, per project); Context (a local folder, a linked chat project, or a URL); Memory (per project, plus account memory unless "Use account memory" is off); Files (stored in the project folder on your computer) [S13].
- **Plans:** Desktop Cowork on all paid plans. Web and mobile Cowork on Pro/Max/Ultra/Team (Team in beta), and Enterprise if an owner enables it [S13].
- **Storage:** projects save to your account. Folder-based local projects move to your account, but their files stay on your computer [S13].
- **Sharing:** like chat projects (Can view / Can edit) on Team/Enterprise; new-version projects can't be shared [S13].
- **Archive:** removes the project's metadata from the UI but not from disk [S13]. A Desktop bug that deleted the name, instructions, links and folders on archive was fixed in v19.9903.0 (2026-12-10) [S24].
- **Classic projects aren't available in Claude Code**; the new version is [S13].
- **Admin keys (Desktop on third-party clouds):** `projectCoordinatorEnabled` (off by default) gives Cowork projects a coordinator; `usageTags` (beta) tags Cowork projects (2026-12-08) [S24].
- **Recommended:** turn off "Use account memory" for client work [doc S13]. Keep the project's folder inside a git-tracked or backed-up location, because the files live only locally [judgement].

### B3. Desktop Code tab, outside projects

- The Code tab has no separate "project" object of its own. You pick a **project folder**, an environment (Local / Cloud / SSH / WSL), a model and a permission mode per session [S18].
- The permission mode you pick is remembered per folder and outranks `defaultMode` in the project's `.claude/` settings [S18].
- **Worktree** is per session or per saved environment; worktrees are stored in `<project-root>/.claude/worktrees/` [S18].
- The Environment card can show and edit the folder's `CLAUDE.md` [S18].
- New-version projects appear in the Code tab sidebar as **Projects** (or under **More**) [S17].
- **Project tags for Claude Code:** set `"attributionProject": "PROJECT_ID"` in `.claude/settings.json` or `~/.claude/settings.json`, or run `/project <id> --save` (Claude Code 2.1.345+). Invalid JSON can break Claude Code [S16].

---

## C. Console / API workspaces (brief)

- Workspaces "separate different projects, environments, or teams" with central billing. Every organization has an undeletable **default** workspace. The default maximum is 1,000 workspaces per organization [S21].
- Developer API keys are scoped to one workspace or to the organization. Archiving a workspace archives its keys and can't be undone [S21].
- Roles: Workspace User, Limited Developer, Developer, Admin, Billing (inherited) [S21].
- Per-workspace spend and rate limits can only be lower than the organization's [S21].
- A **Claude Code** workspace is created automatically at first Console sign-in. It is the only workspace with per-user monthly spend limits [S21].
- **Anthropic's best practices** [doc S21]: plan the structure first; use meaningful names ("Production - Customer Chatbot"); set spend and rate limits; audit access regularly; monitor with the Usage and Cost Analytics API. Example layouts: Dev / Staging / Prod, or one workspace per project.
- **Recommended per project** [judgement]: one workspace per product × environment, for example `myapp-dev` and `myapp-prod`, each with its own keys and a spend limit. Never use the default workspace for production.
- Claude.ai **project tags** are a separate Enterprise feature and don't cover the API or Console [S16].

---

## 2. How to write project instructions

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

---

## 3. Recommended project-knowledge file set

Anthropic says to use clear, descriptive filenames, group related documents in one project, and upload everything relevant up front [doc S4]. For code, select core files only and re-sync often [doc S6]. Put long documents before the question [doc S22]. Classic limits: 30 MB per file, text only except PDFs; PDFs over 100 pages are read as text only [S5].

**Software project** [judgement]:

| File | Contents |
|---|---|
| `00-brief.md` | Goal, users, scope, non-goals, acceptance criteria |
| `10-architecture.md` | Three-sentence overview, components, data flow, stack and versions |
| `20-decisions.md` | Dated ADR-style log: decision, reason, rejected options |
| `30-api-contracts.md` (or the OpenAPI file) | Interfaces Claude must respect |
| `40-conventions.md` | Naming, error handling, testing, branch and PR rules (mirror of the repo's CLAUDE.md) |
| `50-glossary.md` | Domain terms |
| GitHub sync of core source folders only | Not the whole repo [doc S6] |
| `90-status.md` | Current state and open questions; refresh weekly |

**Non-software project** [judgement]:

| File | Contents |
|---|---|
| `00-brief.md` | Goal, audience, deadline, definition of done |
| `10-source-materials/` (PDFs, exports) | Primary sources, each named `<topic>-<source>-<YYYY-MM-DD>` |
| `20-style-guide.md` | Voice, format, brand rules, with reasons [doc S12 on explaining reasoning] |
| `30-examples/` | 2–3 exemplary past outputs |
| `40-decisions.md` | Decision log |
| `50-glossary-and-people.md` | Terms; roles (no personal contact data) |
| `90-status.md` | Progress and open questions |

**Leave out** [judgement unless marked]: secrets, credentials and `.env` files; raw personal or sensitive data; whole repos, `node_modules`, build output or lockfiles (the repo must fit in context [doc S6]); superseded drafts, which retrieval may surface (filename discipline per [S4]); full changelogs and API docs (Anthropic gives the same advice for CLAUDE.md [doc S19]); images inside DOCX or Google Docs, because Claude reads text only [S5][S7].

---

## 4. How a claude.ai Project should relate to a Claude Code repo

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

---

## 5. Updates since 2026-09-01 (dated, one line each)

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

---

## 6. Not read / not verified

- Changelog pages were read only in part: entries between some page boundaries (for example 2026-11-25 to 11-29) may be missing, and only entries filtered for these topics were listed.
- Cowork admin changelog [S24] was read only from 2026-11-17 onward. September to mid-November Desktop entries were not read.
- No classic-project instruction length limit was found.
- No per-project model or style setting for classic projects was found.
- No per-project connector settings for classic projects were found.
- No project-specific artifact behaviour was found. The artifacts article was not read.
- Skills ZIP size limits: not given [S10].
- GitHub integration plan availability: not stated [S6].
- The exact total knowledge capacity in RAG mode is given only as "up to 10x" [S4]; no token figure was found.
- The Team default-on date conflicts: 2026-12-17 [S15] against 2026-12-09 in a search snippet of the 11-30 changelog; the entry itself did not show a date when fetched.
- Desktop docs [S18] were read only to about 65%; any project-grouping text in the remainder was not read.
- The Help Center memory article has internal inconsistencies, such as an "It doesn't apply in projects…" line next to per-project memory text. Treat the memory details as current but check them in the UI.
- anthropic.com/news was not read directly; the search turned up no projects launch post there in range.
- platform.claude.com Claude apps release notes now redirect into claude.com/changelog; they were not read separately.
- Most Help Center pages show relative dates only ("Updated this week").

---

## Sources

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
