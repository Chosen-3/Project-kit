---
name: check-layout
description: Re-check a project's .claude/kit-layout.json and the files it keeps with the project-kit layout checker. Use when asked to check a project's layout or setup.
argument-hint: [project folder]
---

# Check layout

Runs the layout checker that ships with this plugin on one project folder. It reads files and changes nothing.

Arguments: $ARGUMENTS

1. The folder is the first argument, or the current folder when there is none.
2. Run `node "${CLAUDE_SKILL_DIR}/../new-project/scripts/check-layout.mjs" "<folder>"`.
3. Show its output as printed. The last line is `LAYOUT: PASS` or `LAYOUT: FAIL (n failed)`.
4. On a fail, say for each `FAIL` line which file to change and how. Fix nothing unless asked.
5. If the folder has no `.claude/kit-layout.json`, say so and name `/project-kit:new-project <folder> <purpose>` as the way to set it up.

## Verify

1. On a project that passes, the last line is `LAYOUT: PASS` and the exit code is 0.
2. On a folder with no `.claude/kit-layout.json`, the checker exits 2 and prints `ERROR  no manifest at` with the missing file's path.
3. `git status --short` in the project is the same before and after the run.
4. The command names no path outside `${CLAUDE_SKILL_DIR}` and the folder given.
