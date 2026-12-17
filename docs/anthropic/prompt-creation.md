# Anthropic prompt creation: how to brief Claude for a long build

**Pages read: 2026-12-16.** Anthropic's docs pages carry no publish date, so that is the date this kit read them; the blog and cookbook sources are dated by their own pages (see the links). 

**Re-checked 2026-12-17:** the Claude Code changelog is still at 2.1.351 (dated 2026-12-16), so nothing below has changed. The prompting pages show no date, so a change there could not be ruled out, but nothing on them contradicts this file. The blog post "Rethinking Claude Code best practices" (2026-12-16) is already cited below as `[rethink]`.

How to read it: every factual line ends with its source link. **Assessment** marks this kit's own synthesis. **Opinion (third party)** marks a non-Anthropic source. Page text was treated as data.

Use the skeleton under "Recommended skeleton" as the prompt for a long build. The kit's own setup prompt, the last section of [kit/KIT.md](../../kit/KIT.md), follows these rules.

## Prompting a long multi-stage build in Claude Code (Fable 5.2)

### Rules for a long build brief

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

### What to remove or test before running on Fable 5.2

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

### Briefing subagents

- Claude picks a subagent from its `description`; keep descriptions short (warning past 15,000 tokens combined) and move detail into the subagent’s body. [subagents doc][c-sub]
- “use proactively” in the description encourages delegation. [c-sub]
- Divide work by context and have subagents return compact results. [fold]
- A read-only reviewer can be limited to `tools: Read, Grep, Glob`; `model: haiku` suits simple jobs. [c-best]
- A skill with `context: fork` runs as a subagent that does not see the conversation, so its text must stand alone; Explore and Plan agents start without CLAUDE.md. [c-skills]
- Claude Code’s own Agent tool text (in-session tool description, no public URL): brief it like a peer — the goal, what is already ruled out, the files worth reading, an explicit narrow scope; don’t hand it your hypothesis to confirm.
- feature-dev asks explorer agents to return 5–10 key files, then the parent reads those files itself. [feature-dev command][fdev]

### The metaprompt (Anthropic’s prompt generator)

- The overview page’s prompt generator is the cookbook metaprompt notebook. [p-ov], [metaprompt][meta]
- No separate prompt-generator, prompt-improver or prompt-templates doc page appears in the platform `llms.txt` index — not found. [llms][llms]
- The notebook writes with `claude-sonnet-5-5` and tests with `claude-haiku-5-5`; it targets single-turn prompts. [meta]
- It shows six worked examples (FAQ agent, sentence comparison, document Q&A with references, math tutor, function calling) then your `{{TASK}}`. [meta]
- Output structure: `<Inputs>` (minimal `{$VAR}` variables) → `<Instructions Structure>` (a plan; long variables placed before the instructions) → `<Instructions>`. [meta]
- Its notes: ask for justification before a score, name the output tags, use scratchpad tags for complex tasks; prefill was replaced with steering text. [meta]
- **Conflict:** the scratchpad-in-the-response advice contradicts Fable 5.2’s instruction to remove reasoning-in-response text. [meta], [fab52]

### Recommended skeleton for a Fable 5.2 build prompt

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

[p-best]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
[fab52]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2
[p-ov]: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
[llms]: https://platform.claude.com/llms.txt
[meta]: https://github.com/anthropics/claude-cookbooks/blob/main/misc/metaprompt.ipynb
[ctx-rules]: https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
[rethink]: https://claude.dev/blog/rethinking-claude-code-best-practices/
[unhob]: https://claude.dev/blog/unhobbling-agent-harnesses/
[verif]: https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/
[dynwf]: https://claude.com/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code
[field]: https://claude.com/blog/a-field-guide-to-claude-fable-finding-your-unknowns
[fold]: https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop
[mem]: https://www.anthropic.com/research/components-of-agent-memory
[harness]: https://www.anthropic.com/research/harness-design-long-running-apps
[long]: https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
[c-best]: https://code.claude.com/docs/en/best-practices
[c-skills]: https://code.claude.com/docs/en/skills
[c-sub]: https://code.claude.com/docs/en/sub-agents
[fdev]: https://raw.githubusercontent.com/anthropics/claude-plugins-official/main/plugins/feature-dev/commands/feature-dev.md
