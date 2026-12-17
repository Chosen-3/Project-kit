# project-kit

Claude Code plugin that sets up Claude Code in a project folder from the starter kit, so that nothing is missed and a script proves it.

```powershell
claude plugin install project-kit --marketplace Chosen-3/Project-kit
```

Then, in Claude Code: `/project-kit:new-project <folder> <purpose>`. In a new or existing folder it works through the staged "Claude prompt" in `KIT.md`:

- writes the goal, what done means, what is out of scope, the tools the work needs (each `ready`, `missing` or `needs owner`) and every step only you can do in `docs\PROJECT.md`;
- records a decision (kept, created, skipped, proposed or managed, with a reason) for each of the 41 files and settings in `layout.json`, in the project's `.claude\kit-layout.json`;
- creates or extends what it decided: at least `CLAUDE.md`, `CLAUDE.local.md`, `.claude\skills\<project-name>\SKILL.md` (ending in `## Verify` checks), `.claude\agents\verifier.md`, `.claude\settings.json`, `.gitignore`, `README.md` and a git repo, plus `docs\claude-project.md` (a paste-ready Claude Project pack) when the work calls for one;
- runs `scripts\check-layout.mjs` until it prints `LAYOUT: PASS`, then the project's own Verify checks.

It keeps existing files and adds only what is missing. In a new repo it makes one first commit; it never pushes.

Later, `/project-kit:check-layout <folder>` runs the same checker again on a project that is already set up. It reads files and changes nothing.

- `skills/new-project/KIT.md` and `skills/new-project/layout.json` are copies of `kit/KIT.md` and `kit/layout.json`. Edit those only; `node tools/sync-kit.mjs` copies them here.
- `skills/new-project/scripts/check-layout.mjs` is plain Node with no dependencies: `node check-layout.mjs <project-folder> [--init] [--decisions-only] [--json]`. Exit 0 pass, 1 fail, 2 usage error.
- `plugin.json` sets no `version`, so each pushed commit is a new version. Turn on auto-update for the marketplace (`/plugin` > Marketplaces) and every PC picks up each refresh.
- Access: the skill reads the files beside it and writes only inside the project folder. It has no hooks and no MCP servers, and `disable-model-invocation` keeps it out of the skill listing, so it adds no tokens until you run it. `check-layout` stays in the listing as one short line, so Claude can run it when a project's skill asks for it.
