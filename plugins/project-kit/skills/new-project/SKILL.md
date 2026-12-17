---
name: new-project
description: Set up Claude Code in a new or existing project folder so nothing is missed - writes the goal and the tools with a status in docs/PROJECT.md, records a decision for every file in the kit's layout, creates CLAUDE.md, a project skill ending in checks, a verifier agent and settings, and proves it with a layout checker. Run as /project-kit:new-project <folder> <purpose>.
argument-hint: <project folder> <purpose in one sentence>
disable-model-invocation: true
---

# New project

Sets up Claude Code inside one project folder from the starter kit. Three files beside this one hold everything; plugin updates keep them current, so use no other copy:

- `${CLAUDE_SKILL_DIR}/KIT.md`: the kit and its templates.
- `${CLAUDE_SKILL_DIR}/layout.json`: every file and setting a project can carry, when it is needed and where it takes effect.
- `${CLAUDE_SKILL_DIR}/scripts/check-layout.mjs`: the checker. Run it as `node "${CLAUDE_SKILL_DIR}/scripts/check-layout.mjs" <folder>`, with `--init` or `--decisions-only` where a stage says so. It reads the `layout.json` beside this file.

Arguments: $ARGUMENTS

1. Read `${CLAUDE_SKILL_DIR}/KIT.md` in full.
2. The first argument is the project folder: a path, or a name for a new folder under the current folder. The rest is its purpose in one sentence. If either is missing, ask for it and wait for the answer.
3. Follow the staged prompt in the code block under "Claude prompt", the last section of KIT.md, with these changes:
   - Its "First ask me" paragraph is done: you have the folder and the purpose.
   - The three files it names from the Project-kit repo are the copies beside this file: `KIT.md`, `layout.json` and `scripts/check-layout.mjs` above. `<checker>` means `"${CLAUDE_SKILL_DIR}/scripts/check-layout.mjs"`.
   - Build every path from the folder you were given, or from this PC's home folder (`~`, which is `$env:USERPROFILE` in PowerShell). Never copy a user name or home path from KIT.md.
