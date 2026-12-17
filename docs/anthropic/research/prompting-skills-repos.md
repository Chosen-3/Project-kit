# Prompting, skills and repo layout for agent work — research notes

Researched 2026-12-16 from live pages (firecrawl, curl of the `.md` doc forms, `gh api` for GitHub repos). Anthropic docs pages carry no publish date; blog dates are as shown on each page. Saved page copies are not included.

**Conventions.** Every factual line ends with a source link; the link’s target is the full URL (definitions at the end of the file). Lines marked **Assessment** are my synthesis, not a source claim. Lines marked **Opinion (third party)** come from a non-Anthropic, non-standards source. Page text was treated as data.

---

## Part 1 — Prompting a long multi-stage build in Claude Code (Fable 5.2)

### 1.1 Rules for a long build brief

**Goal and context**
- Write as if briefing a brilliant new employee with no context; the colleague test applies (would a colleague with no context understand it?). [best-practices][p-best]
- Explain *why* behind each rule instead of bare “NEVER”; the model generalises from the reason. [p-best]
- Give the goal, the reasons and the completion criteria; prescribe steps only where order or completeness really matters. [unhobbling][unhob]
- Tell Claude what it cannot see (test: could it find this itself, and would it look?). [code best-practices][c-best]
- Keep “be ambitious” style encouragement where you want scope; it still helps. [c-best]
- Rich references beat thin specs: point at code, tests, rubrics, HTML artifacts. [new rules of context engineering][ctx-rules]
- Long data goes at the top and the question at the end (up to 30% better on long-context tasks). [p-best]
- For an unfamiliar or fuzzy build, find unknowns first: a blind-spot pass, an interview one question at a time, references (source code is best), then a plan that leads with the decisions most likely to change. [field guide][field]
- Interview → write `SPEC.md` → start a fresh session to build from it. [c-best]

**Success criteria and “done”**
- Before prompting, have success criteria, a way to test them empirically, and a first draft. [overview][p-ov]
- Define “done” as a runnable check: e.g. “You’re done when `scripts/check.sh` passes”, backed by a Stop hook. [rethinking best practices][rethink]
- Write acceptance tests first (end-to-end, property, differential), then deny edits to them (`Edit(/tests/acceptance/**)`). [rethink], [verification post][verif]
- A Stop hook that exits 2 blocks the stop; exit 1 counts as a broken hook; it gives up after three tries in the post’s script. [rethink]
- Docs example Stop hook: `pnpm tsc --noEmit 1>&2 || exit 2`; block cap 8 (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`). [c-best]
- `/goal` and `/verify` are first-party ways to give the model a check; ask for evidence (command output) in the report. [c-best]
- A change must not be able to modify its own checks; cheap checks run first; a human steps in after three failed rounds. [verif]

**Constraints and approvals**
- Anything that must never happen belongs in a deny rule, hook or CI check, not in prose. [rethink], [c-best]
- Deny rules hold in every permission mode. [c-best]
- In the prompt, approvals must name the exact action (“Yes, run the migration on staging”), not “go”. [Fable 5.2 page][fab52]
- A broad approval rule (e.g. “ask before sending anything outside the conversation”) held back about half of routine requests in testing; name the steps that need no approval. [fab52]
- “never” is read as absolute; prefer scoped wording such as “ask for approval before deleting files”. [fab52]
- Unattended runs: answer five questions — what done means, what checks it, what it may touch, what stops it, where the result goes and who signs off. [c-best]
- Give unattended runs a way to report problems instead of stalling. [unhob]
- Rethinking’s template ends with: open a PR with how you tested it, the decisions, the risk and how to revert; leave the merge to the human. [rethink]

**Finishing the whole task**
- For lower-effort agentic work, add the “finish the whole task” block: keep going while work is owed, work through ordinary obstacles, leave deliberate blockers alone and report them, keep confirmation for risky actions. [fab52]
- In Anthropic’s test it halved unfinished sessions and cost about 30% more output tokens. [fab52]
- Show real limits (time, budget) and say whether to finish fast or use the resources available; undersized token budgets hurt (41% vs 100% in the post’s test). [unhob]

**Effort**
- Start Fable 5.2 at `high`; `low` suits subagents; use `xhigh` only where a gain is measured; keep `max` for finding the ceiling. [fab52]
- Effort barely changes reply length — set length in the prompt. [fab52]
- Claude Code’s default effort is `medium`; select Fable with `/model fable`. [c-best]

**Code ownership**
- The sentence “the owner and long-term maintainer of this codebase” raised consolidation from under 10% to about 75% and output tokens by 70–80%, and produced unasked changes. [fab52]
- Leave it out when the user owns the code; a scope rule does not cancel it. [fab52]

**Delegation**
- Whether Fable delegates depends on the harness; rewrite the subagent tool description only if it over-delegates (state the cost, when delegation is and is not worth it, how to brief). [fab52]
- At `xhigh`/`max` it uses subagents to review its own work; check which model subagents default to. [fab52]
- Mandatory delegation cost +55% in the unhobbling tests; tell Claude when delegation is worthwhile, divide work by context, avoid fixed org-chart roles. [unhob], [fold subagents][fold]
- Keep subagents for measurable context bloat, parallel fresh-context work, or tool-selection conflict; otherwise a single agent with skills often wins. [fold]
- Claude Code’s “stop doing” list includes using subagents merely to protect context or to get a better answer. [c-best]

**Verification**
- Running the change is verification: add a verify skill at `.claude/skills/verify/SKILL.md`. [verif], [rethink]
- A session that starts with a `verify` or `simplify` skill in place is told to run it before each commit (v2.1.286+). [Claude Code skills][c-skills]
- Per-call reviewers (+89% cost) and verification rituals (+23%) are anti-patterns; run final checks against the criteria and limit retries. [unhob]
- Split roles: a fresh agent finds problems, the PR agent fixes, rules decide the merge; one reviewer with a `REVIEW.md` (file+line evidence, at most five nits, skip CI-covered items). [rethink], [verif]

**Progress and reporting**
- Set `thinking.display: "updates"`; a fallback sentence asks for a one-line update every few tool calls. [fab52]
- “Signal intent” text (opening line, brief updates, standalone closing recap) costs about 20% more tokens. [fab52]
- For final reports use the “communicating clearly” block: low-context reader, key points first, plain controlled English, no made-up terms. [fab52]

**Long, multi-window builds**
- First window sets up tests and an `init.sh`; track state in `tests.json`, `progress.txt` and git; prefer a fresh window over compaction. [p-best]
- The 2025 harness post: an initializer writes a feature-list JSON, `init.sh`, `claude-progress.txt` and a first commit; later sessions work one feature at a time. [long-running harnesses][long]
- Planner/generator/evaluator harness with “sprint contracts” defining done and files as the hand-off medium; the evaluator pays off only beyond what one agent can do, and sprints were dropped with Opus 4.6. [harness design][harness]
- For very large fan-outs use a dynamic workflow (“ultracode”); it counters agentic laziness, self-preferential bias and goal drift, and is not for regular coding tasks. [dynamic workflows post][dynwf]

### 1.2 What to remove or test before running on Fable 5.2

- Standing “always delegate” instructions. [fab52]
- Token budgets shown to the model (removing them lowered cost). [fab52]
- Harness edits to earlier turns — keep history append-only. [fab52], [p-best]
- Opus 5.5-era “treat that answer as done” lines. [fab52]
- Instructions to think less, or “answer directly without deliberating” (no longer stops thinking at `medium`+). [fab52]
- Hard style rules (they produce choppy prose). [fab52]
- Accumulated cautions and outdated notes; rewrite absolute rules with scope and reason. [fab52]
- Instructions to write reasoning out in the response (can trigger a `reasoning_extraction` refusal). [fab52]
- Anti-laziness boosters (“keep going”, “don’t be lazy”); boosters cost +11% in tests. [p-best], [unhob], [c-best]
- “think hard”, IMPORTANT/MUST in caps, folder tours, step-by-step recipes, old fixes, anything a tool can check. [rethink], [c-best]
- Reasoning scaffolds, fixed processes and narrow tools. [unhob]
- Fixed memory rules such as “record only failures” — tell Claude what memory is for, not how. [agent memory][mem]
- Over 80% of Claude Code’s own system prompt was removed with no measurable loss. [ctx-rules]
- Audit tools: `/doctor prompt-audit` (CLAUDE.md, skills, config), `/claude-api prompt-audit` and `/claude-api harness-audit`. [c-skills], [unhob]
- Order of work: set effort explicitly → review carried-over text → run your longest tasks → add fixes one at a time and measure. [fab52]

### 1.3 Briefing subagents

- Claude picks a subagent from its `description`; keep descriptions short (warning past 15,000 tokens combined) and move detail into the subagent’s body. [subagents doc][c-sub]
- “use proactively” in the description encourages delegation. [c-sub]
- Divide work by context and have subagents return compact results. [fold]
- A read-only reviewer can be limited to `tools: Read, Grep, Glob`; `model: haiku` suits simple jobs. [c-best]
- A skill with `context: fork` runs as a subagent that does not see the conversation, so its text must stand alone; Explore and Plan agents start without CLAUDE.md. [c-skills]
- Claude Code’s own Agent tool text (in-session tool description, no public URL): brief it like a peer — the goal, what is already ruled out, the files worth reading, an explicit narrow scope; don’t hand it your hypothesis to confirm.
- feature-dev asks explorer agents to return 5–10 key files, then the parent reads those files itself. [feature-dev command][fdev]

### 1.4 The metaprompt (Anthropic’s prompt generator)

- The overview page’s prompt generator is the cookbook metaprompt notebook. [p-ov], [metaprompt][meta]
- No separate prompt-generator, prompt-improver or prompt-templates doc page appears in the platform `llms.txt` index — not found. [llms][llms]
- The notebook writes with `claude-sonnet-5-5` and tests with `claude-haiku-5-5`; it targets single-turn prompts. [meta]
- It shows six worked examples (FAQ agent, sentence comparison, document Q&A with references, math tutor, function calling) then your `{{TASK}}`. [meta]
- Output structure: `<Inputs>` (minimal `{$VAR}` variables) → `<Instructions Structure>` (a plan; long variables placed before the instructions) → `<Instructions>`. [meta]
- Its notes: ask for justification before a score, name the output tags, use scratchpad tags for complex tasks; prefill was replaced with steering text. [meta]
- **Conflict:** the scratchpad-in-the-response advice contradicts Fable 5.2’s instruction to remove reasoning-in-response text. [meta], [fab52]

### 1.5 Recommended skeleton for a Fable 5.2 build prompt

**Assessment:** the skeleton is my assembly. Each section cites the guidance it rests on. Fill every bracket; delete sections that don’t apply.

```text
# Goal
[What must exist when this is finished, who uses it, and why it matters.]
[What is out of scope.]

# Context you can't see
[Decisions already made and why; constraints from outside the repo; links to SPEC.md,
reference code, designs, rubrics. Long material goes above this prompt, the ask goes last.]

# Done means
You're done when [scripts/check.sh passes] and [/verify shows X working in the running app].
Acceptance tests in tests/acceptance/ are fixed; don't edit them.

# How to work
Make the small decisions yourself and commit as you go.
Use subagents only where work can run in parallel or would flood your context;
give each one the goal, what's ruled out, the files to read, and a narrow scope.
[Time/budget: finish within N; use what you need.]

# Approvals
No approval needed for: [editing files in this repo, running tests, local builds, commits on this branch].
Ask first for: [deleting files, anything that leaves the repo — push, deploy, sending messages].

# If you get stuck
Work through ordinary obstacles. If something is blocked on purpose or you can't reach it,
push what you have and tell me exactly what's blocking.

# Report
Open a PR (or write REPORT.md) with: how you tested it and the output, the decisions you made,
the risk, and how to revert. Key points first, plain words. Leave the merge to me.
```

| Section | Why it is there |
|---|---|
| Goal + out of scope | Goal, reasons and criteria beat prescribed steps. [unhob]; rethinking’s template opens with what, why and out of scope. [rethink] |
| Context you can’t see | Tell Claude what it can’t see. [c-best]; rich references over thin specs. [ctx-rules]; long data at the top, query last. [p-best] |
| Done means | A runnable check plus Stop hook defines done. [rethink], [c-best]; locked acceptance tests. [verif] |
| How to work | Small decisions and commits are Claude’s. [rethink]; delegation only where worthwhile, divided by context. [unhob], [fold]; real limits stated. [unhob] |
| Approvals | Name exact approved and exempt steps; broad rules stall routine work. [fab52]; hard limits live in deny rules/hooks, not here. [c-best] |
| If you get stuck | The “finish the whole task” block’s behaviour, including reporting deliberate blockers. [fab52] |
| Report | PR with test evidence, decisions, risk and revert. [rethink]; “communicating clearly” style. [fab52] |
| Not included | No ownership sentence when you own the code; no “think hard”, caps, boosters, token budgets or reasoning-in-response lines. [fab52], [rethink], [unhob] |

Runtime settings, not prompt text: effort `high` set explicitly; deny rules for tests, hooks, settings and `check.sh`; Stop hook. [fab52], [rethink]

---

## Part 2 — Authoring skills

### 2.1 Checklist

**Frontmatter and naming**
- `name`: at most 64 characters, lowercase letters, digits and hyphens only, no XML tags, must not contain “anthropic” or “claude”. [skills best practices][s-best]
- `description`: non-empty, at most 1,024 characters (platform), no XML tags, says what the skill does *and* when to use it. [s-best]
- In Claude Code `description` + `when_to_use` are truncated at 1,536 characters in the listing; put the key use case first. [c-skills]
- Write the description in third person (“Processes Excel files…”), with the key terms a request would contain. [s-best]
- Prefer gerund names (`processing-pdfs`); avoid vague names (`helper`, `utils`). [s-best]
- skill-creator says Claude tends to undertrigger, so make descriptions “a little bit pushy”. [skill-creator][screator]
- **Tension:** the Claude Code doc’s fix for a skill that triggers too often is a more specific description. [c-skills] **Assessment:** be specific first; add trigger phrases only when an eval shows undertriggering.
- Uploads to claude.ai, the Skills API and `package_skill.py` accept only `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`; other keys fail hard. [c-skills]
- Claude Code adds `disable-model-invocation`, `user-invocable`, `allowed-tools`, `context: fork`, `agent`, `paths`, `model`, `effort`, `hooks` and others. [c-skills]

**Length and progressive disclosure**
- Metadata costs about 100 tokens per skill at startup; the body loads on trigger (under 5k tokens); resources load as needed. [skills overview][s-ov]
- Keep the `SKILL.md` body under 500 lines; split beyond that. [s-best], [c-skills]
- Assume Claude is already smart: only add what it lacks; each paragraph must justify its tokens. [s-best]
- Keep references one level deep from `SKILL.md`; nested references get partially read. [s-best]
- Give reference files over 100 lines a table of contents. [s-best]
- Organise by domain (`references/aws.md`, `gcp.md`, …) so only the relevant file loads. [screator], [s-best]
- Link each supporting file from `SKILL.md` and say what it holds and when to read it. [c-skills]
- Once loaded, a skill stays in context and is not re-read; after compaction only its first 5,000 tokens are re-attached, so put the most important instructions near the top. [c-skills]
- Write guidance that should hold for the whole task as standing instructions (“Run the tests after every edit”). [c-skills]
- Don’t state the obvious; keep a Gotchas section; avoid railroading. [skills lessons][skl-lessons]
- No time-sensitive text, or put it under an “Old patterns” section; use consistent terms. [s-best]
- Use forward slashes in paths, including on Windows. [s-best]
- Give one default plus an escape hatch, not a menu of options. [s-best]
- Explain why instead of heavy MUSTs. [screator]

**Scripts and assets**
- Folder anatomy: `SKILL.md`, `scripts/` (executed), `references/` (read when needed), `assets/` (used in output). [screator]
- Scripts are more reliable than generated code and only their output costs tokens. [s-best], [s-ov]
- Scripts should handle errors themselves and document every constant. [s-best]
- Bundle a script when test runs show agents rewriting the same helper. [screator]
- Plan → validate the plan with a script → execute → verify for risky batch changes. [s-best]
- Use fully qualified MCP tool names (`Server:tool`); state package installs explicitly. [s-best]

**Invocation control**
- `disable-model-invocation: true` for side-effect workflows (deploy, commit, send); Claude can’t run it on its own and its description leaves context. [c-skills]
- `user-invocable: false` for background knowledge only Claude should load. [c-skills]
- A rule that must hold every time belongs in a hook, not the skill. [c-skills]

**Evaluation**
- Build evaluations first: run without the skill, record failures, write three scenarios, measure a baseline, then write the minimum instructions. [s-best]
- Compare with-skill vs without-skill in fresh sessions; triggering ≠ working. [c-skills]
- skill-creator automates this: `evals/evals.json`, one subagent per case, `grading.json`, `benchmark.json`, blind A/B between versions, description tuning, HTML viewer. [c-skills], [screator]
- Use substantive test prompts; simple one-step requests won’t trigger a skill however good the description is. [screator]
- For plugin skills, `claude plugin eval` runs with and without the plugin and can gate CI. [c-skills]
- `claude plugin validate .claude/skills` finds broken frontmatter. [c-skills]
- Test with every model you plan to use. [s-best]
- Develop with “Claude A” (author) and observe “Claude B” (fresh user of the skill). [s-best]

**Security**
- Use skills only from trusted sources; audit bundled code before use. [s-ov], [skills post][e-skills]

### 2.2 How Anthropic structures multi-phase workflows

- feature-dev (a command, not a skill) runs seven phases: Discovery → Codebase Exploration (2–3 explorer agents) → Clarifying Questions (“DO NOT SKIP”) → Architecture Design (2–3 architect agents, user picks) → Implementation (waits for approval) → Quality Review (3 reviewer agents) → Summary. [fdev]
- Each phase states a **Goal** and numbered **Actions**; it tracks progress with a todo list. [fdev]
- **Assessment:** feature-dev is human-in-the-loop at three gates; for an unattended Fable run, those gates become stated decisions plus a check-defined “done” (Part 1).
- skill-creator: capture intent → interview → write SKILL.md → test cases → spawn with-skill and baseline runs in the same turn → draft assertions while they run → grade → viewer → read feedback → improve → repeat. [screator]
- Its improvement rules: generalise from feedback, keep the prompt lean, explain the why, bundle repeated work. [screator]
- Platform guidance: give complex skills a copyable checklist and a validator → fix → repeat feedback loop. [s-best]
- plugin-dev layout: per-topic skills, each with `SKILL.md`, `references/`, `examples/` and `scripts/` (validators, linters). [plugin-dev tree][pdev]
- Dynamic-workflow patterns: classify-and-act, fan-out-and-synthesize, adversarial verification, generate-and-filter, tournament, loop until done. [dynwf]

### 2.3 Skill vs plugin vs subagent vs workflow (and the rest)

| Use | When | Source |
|---|---|---|
| CLAUDE.md | Facts every session needs: build/test commands, conventions, gotchas; under 200 lines | [c-features][c-feat], [c-best] |
| `.claude/rules/` | Path-scoped guidance (`paths:` frontmatter) | [c-feat] |
| Skill | Reference material needed sometimes, or a repeatable workflow you start with `/name`; capture after you paste the same playbook a third time | [c-feat] |
| Hook | Something that must happen every time | [c-feat] |
| Subagent | A side task that would flood context; parallel work; a specialised or restricted worker | [c-feat], [c-sub] |
| Dynamic workflow | Work that outgrows a handful of subagents, or findings you want cross-checked; dozens to hundreds of agents; resumable | [c-wf][c-wf], [c-feat] |
| Plugin | Packaging: several skills/agents/hooks/MCP servers as one versioned unit for many repos or other people | [c-plugins][c-plug], [c-feat] |
| MCP | Access to an external system | [c-feat] |

- Skills, subagents and hooks all work without a plugin; a plugin is only the packaging layer. [c-plug]
- In a workflow the script holds the plan and intermediate results; with subagents and skills Claude decides turn by turn. [c-wf]
- They combine: a subagent can preload skills (`skills:`); a skill can run isolated with `context: fork`. [c-feat]
- Distribution: commit `.claude/skills/`, ship in a plugin’s `skills/`, or push via managed settings. [c-skills]
- Shared skills that need their own version history or must work across repos should become a plugin. [large codebases][c-large]
- Plugin layout: `.claude-plugin/plugin.json`, `commands/`, `agents/`, `skills/`, `hooks/`, `.mcp.json`, `README.md`. [claude-code plugins README][cc-plugins], [claude-plugins-official README][cpo]
- Anthropic’s plugins now live in `claude-plugins-official`; third-party plugins are submitted at claude.ai, not by PR; a published plugin’s `name` must not change (use `displayName`). [cpo]

---

## Part 3 — Repo layout for agent work

### 3.1 Agent instruction files

- `CLAUDE.md` at the root (or `.claude/CLAUDE.md`); `CLAUDE.local.md` for personal notes, gitignored. [memory doc][c-mem], [c-best]
- Keep it under 200 lines, concrete and checkable; imports do not reduce context; `/status` warns past 40,000 characters per file. [c-mem]
- Remove what Claude can derive; keep commands, conventions and gotchas, each rule with its reason. [rethink], [ctx-rules]
- Monorepo: root CLAUDE.md for repo-wide rules, one per package or subsystem; subdirectory files load on demand. [c-large]
- Path-scoped rules in `.claude/rules/` are the central alternative. [c-large]
- Revisit CLAUDE.md after major model releases. [c-large]
- **AGENTS.md:** an open Markdown format, a “README for agents”, no required fields; the nearest file to the edited file wins; stewarded by the Agentic AI Foundation. [agents.md][agentsmd]
- Claude Code reads AGENTS.md only when no CLAUDE.md/CLAUDE.local.md exists (v2.1.277+); the “Project instructions” setting can load both; `@AGENTS.md` imports it into CLAUDE.md. [c-mem]
- Claude Code does not read `AGENTS.local.md`, `AGENTS.override.md` or `.agents/`. [c-mem]
- **Assessment:** for a Claude-only private repo, CLAUDE.md alone is enough; for a repo other agents also use, keep AGENTS.md as the source and `@AGENTS.md` from a short CLAUDE.md.

### 3.2 File inventory

“Solo private” and “What an agent gains” are **Assessment** unless a source is cited.

| File | Purpose | Solo private | Shared/public | What an agent gains |
|---|---|---|---|---|
| `CLAUDE.md` | Commands, conventions, gotchas [c-mem] | Yes | Yes | Loaded every session [c-feat] |
| `AGENTS.md` | Same, for many agents [agentsmd] | Optional | If other agents are used | Read by Claude Code only without CLAUDE.md [c-mem] |
| `.claude/settings.json` | Shared permissions, deny rules, hooks [c-large] | Yes | Yes | Enforced limits (deny rules hold in every mode) [c-best] |
| `.claude/settings.local.json` | Personal settings [c-large] | Yes (not committed) | Not committed | — |
| `.claude/skills/<name>/SKILL.md` | Repo procedures, e.g. `verify`, `run-<app>` [c-skills] | Yes | Yes | On-demand procedures; `verify` runs before commits [c-skills] |
| `.claude/rules/*.md` | Path-scoped rules [c-large] | If needed | If needed | Rules only for matching files |
| `.claude/agents/*.md` | Custom subagents [c-sub] | If reused | If reused | Restricted, reusable workers |
| `.claude/hooks/on-stop.sh` + `scripts/check.sh` | Stop hook running the definition of done [rethink] | Yes | Yes | A hard “done” it can’t skip |
| `tests/acceptance/` | Fixed acceptance tests, edit-denied [rethink] | Yes | Yes | An objective target |
| `REVIEW.md` | Review rules for the reviewer agent [rethink] | Optional | Yes | Consistent, evidence-based reviews |
| `README.md` | What it does, why, how to start, help, maintainers; root, `.github` or `docs`; truncated past 500 KiB [GitHub README][gh-readme] | Yes | Yes | `/run` and `/verify` infer launch steps from it [c-skills] |
| `LICENSE` | Terms of use; no license = default copyright; can’t be an account-wide default [GitHub license][gh-lic], [gh-health] | Optional | Yes for open source | — |
| `CONTRIBUTING.md` | How to contribute; root, `docs` or `.github` [GitHub contributing][gh-contrib] | No | Yes | Contributor rules it can follow |
| `SECURITY.md` | Supported versions and how to report a vulnerability [GitHub security policy][gh-sec] | No | Yes | — |
| `CODE_OF_CONDUCT.md`, `SUPPORT.md` | Community standards, help channels [gh-health] | No | Yes | — |
| `.github/CODEOWNERS` | Auto-requests owner review; can be required by branch protection; `.github/`, root or `docs/`; under 3 MB [GitHub CODEOWNERS][gh-co] | Optional | Yes | Rethinking puts `/.github/ /.claude/ /scripts/check.sh /tests/acceptance/` under human ownership [rethink] |
| `.github/ISSUE_TEMPLATE/`, PR template | Structured issues/PRs; default branch only [GitHub templates][gh-tpl] | No | Yes | Issue templates give `@claude` runs context up front [GitHub Actions doc][c-gha] |
| `.github/workflows/*.yml` | CI: events → jobs → steps [GitHub workflows][gh-wf] | Yes | Yes | CI runs `check.sh` on every PR [rethink] |
| `.gitignore` | Shared ignore patterns; per-user patterns go in `info/exclude` or `core.excludesFile`; tracked files unaffected [gitignore][gitignore] | Yes | Yes | Claude’s searches respect `.gitignore` [c-large] |
| `.gitattributes` | Per-path attributes such as `text`/`eol` line-ending rules [gitattributes][gitattr] | Yes on Windows | Yes | Stable line endings across platforms |
| `.editorconfig` | Indentation, charset, end-of-line, final newline; closer files win; `root = true` stops the search [EditorConfig][editorcfg] | Optional | Yes | — |
| `.worktreeinclude` | Untracked files to copy into worktrees [c-best] | If using worktrees | If using worktrees | Parallel sessions start ready |

- GitHub reads health files from `.github`, then root, then `docs`; account-wide defaults can live in a public `.github` repo. [gh-health]
- In GitHub Actions, store keys as secrets, grant minimal permissions, keep CLAUDE.md concise, cap with `--max-turns` and timeouts. [c-gha]

### 3.3 Docs folder conventions

- Anthropic first-party practice uses: `SPEC.md` from an interview [c-best]; an implementation plan and `implementation-notes.md` with a Deviations section [field]; progress files (`claude-progress.txt` or `progress.txt`) and a feature-list JSON / `tests.json` [long], [p-best]; harness agents hand off through files [harness].
- No Anthropic page found that prescribes a `docs/` folder layout — not found.
- **Opinion (third party):** ADRs record a justified, architecturally significant design choice; the format was popularised by Michael Nygard (2011); templates include MADR and Y-statements. [adr.github.io][adr]
- **Assessment:** a workable layout is `docs/specs/`, `docs/plans/`, `docs/adr/NNNN-title.md`; link them from CLAUDE.md rather than inlining them, so they load only when needed (consistent with progressive disclosure in [ctx-rules]).

---

## Not read / not verified

- Platform prompt library (`/prompt-engineering/prompt-library`) — seen only in the sitemap, not read.
- `p-develop-tests.md` (define success criteria / develop tests page) — downloaded, not read.
- Claude Code plugin component and plugin-creation pages (`c-plugins-components.md`, `c-plugins-create.md`) — downloaded, not read.
- plugin-dev’s individual skills (skill-development, agent-development, etc.) — only the file tree was read; the README was downloaded but not read.
- agentskills.io specification — the repo’s `spec/` file only points there; the spec itself was not read.
- claude.dev posts not read: PRs doubled (12-08), shipping guide (11-24), which-model (11-09), code review (10-15), agent automations (10-08).
- “Steering Claude Code: when to use CLAUDE.md, skills, hooks…” blog post — linked from the features page, not read.
- Field guide (claude.com) shows no publish date; fold-subagents date (Oct 22, 2026) is from a listing page, not the article.
- Subagent-briefing rules quoted from Claude Code’s in-session Agent tool text have no public URL.
- GitHub docs pages redirected; cited URLs are the ones fetched. The GitHub PR-template and issue-forms how-to pages and branch-protection docs were not read.
- Measured percentages (Fable 5.2 page, unhobbling post) are Anthropic’s reported results, not reproduced here.

[p-best]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
[fab52]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2
[p-ov]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
[llms]: https://platform.claude.com/llms.txt
[meta]: https://github.com/anthropics/claude-cookbooks/blob/main/misc/metaprompt.ipynb
[ctx-rules]: https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
[rethink]: https://claude.dev/blog/rethinking-claude-code-best-practices/
[unhob]: https://claude.dev/blog/unhobbling-agent-harnesses/
[verif]: https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/
[skl-lessons]: https://claude.dev/blog/lessons-from-building-claude-code-how-we-use-skills/
[dynwf]: https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code
[field]: https://claude.com/blog/a-field-guide-to-claude-fable-finding-your-unknowns
[fold]: https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop
[mem]: https://www.anthropic.com/research/components-of-agent-memory
[harness]: https://www.anthropic.com/research/harness-design-long-running-apps
[long]: https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
[e-skills]: https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
[c-best]: https://code.claude.com/docs/en/best-practices
[c-mem]: https://code.claude.com/docs/en/memory
[c-large]: https://code.claude.com/docs/en/large-codebases
[c-skills]: https://code.claude.com/docs/en/skills
[c-sub]: https://code.claude.com/docs/en/sub-agents
[c-plug]: https://code.claude.com/docs/en/plugins/overview
[c-wf]: https://code.claude.com/docs/en/workflows
[c-feat]: https://code.claude.com/docs/en/features-overview
[c-gha]: https://code.claude.com/docs/en/github-actions
[s-ov]: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
[s-best]: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
[screator]: https://raw.githubusercontent.com/anthropics/skills/main/skills/skill-creator/SKILL.md
[fdev]: https://raw.githubusercontent.com/anthropics/claude-plugins-official/main/plugins/feature-dev/commands/feature-dev.md
[pdev]: https://github.com/anthropics/claude-plugins-official/tree/main/plugins/plugin-dev
[cc-plugins]: https://github.com/anthropics/claude-code/blob/main/plugins/README.md
[cpo]: https://github.com/anthropics/claude-plugins-official/blob/main/README.md
[agentsmd]: https://agents.md/
[gh-health]: https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file
[gh-co]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[gh-tpl]: https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/about-issue-and-pull-request-templates
[gh-sec]: https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository
[gh-contrib]: https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors
[gh-lic]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository
[gh-readme]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes
[gh-wf]: https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows
[gitignore]: https://git-scm.com/docs/gitignore
[gitattr]: https://git-scm.com/docs/gitattributes
[editorcfg]: https://editorconfig.org/
[adr]: https://adr.github.io/
