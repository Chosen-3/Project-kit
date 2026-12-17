// Tests for plugins/project-kit/skills/new-project/scripts/check-layout.mjs.
// Each test builds a project in a temp folder, changes one thing from a known-good project,
// and expects exactly one rule to fail. Run: node --test tests/*.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_DIR = join(ROOT, 'plugins/project-kit/skills/new-project');
const SCRIPT = join(SKILL_DIR, 'scripts/check-layout.mjs');
const CATALOG = JSON.parse(readFileSync(join(SKILL_DIR, 'layout.json'), 'utf8'));
const PROJECT = 'demo-app';

function run(folder, ...args) {
  const p = spawnSync(process.execPath, [SCRIPT, folder, ...args], { encoding: 'utf8' });
  return { code: p.status, out: p.stdout, err: p.stderr };
}

function runJson(folder, ...args) {
  const p = run(folder, ...args, '--json');
  assert.ok(p.out, `no JSON output; stderr: ${p.err}`);
  return { code: p.code, report: JSON.parse(p.out) };
}

const failedRules = (report) => [...new Set(report.results.filter((x) => x.status === 'FAIL').map((x) => x.rule))].sort();

function write(dir, rel, text) {
  mkdirSync(dirname(join(dir, rel)), { recursive: true });
  writeFileSync(join(dir, rel), text, 'utf8');
}

const CLAUDE_MD = `# Demo App
<!-- Loads in full every session. -->

## What it is
- Purpose: a small demo used by the layout tests.
- Goal and tools: docs/PROJECT.md

## How to run
- Start: \`node app.mjs\`
- Check: \`node --test\`

@AGENTS.md
`;

const PROJECT_MD = `# Demo App: goal and tools
<!-- The brief. -->

## Goal
- A demo app that prints a greeting, for the layout tests.

## Done means
<!-- Checks someone can run or see. -->
- \`node app.mjs\` prints hello

## Out of scope
- Anything else.

## Tools and access
<!-- Status is ready, missing, or needs owner. -->
| Tool | Kind | Used for | Status |
| --- | --- | --- | --- |
| node | runtime | running the app and tests | ready |
| github | account | hosting the repo | needs owner |
| jq | CLI | reading JSON | missing |

## Needs the owner
- [ ] Sign in to GitHub.

## Where it runs
- Local sessions: yes
- Cloud sessions or a Project: yes, see docs/claude-project.md
`;

const SKILL_MD = `---
name: ${PROJECT}
description: Run, change and check the demo app. Use when working on it.
---

# Demo App

## Run
- \`node app.mjs\`: prints hello

## Change
- Edit app.mjs, then run the Verify list.

## Verify
<!-- 4-9 checks. -->
1. \`node app.mjs\` prints \`hello\`.
2. \`node --test\` exits 0.
3. \`git status\` shows a clean tree.
4. \`node check-layout.mjs .\` prints \`LAYOUT: PASS\`.
`;

const VERIFIER_MD = `---
name: verifier
description: Runs the Verify checks and reports pass or fail for each.
tools: Read, Grep, Glob, Bash
---
You check work you didn't do.
`;

const SETTINGS = {
  $schema: 'https://json.schemastore.org/claude-code-settings.json',
  permissions: { allow: ['Bash(node --test)'], ask: ['Bash(git push *)'], deny: ['Read(./.env)', 'Read(./.env.*)'] },
};

const MCP = { mcpServers: { api: { type: 'http', url: 'https://api.example.com/mcp', headers: { Authorization: 'Bearer ${API_KEY}' } } } };

const GITIGNORE = 'CLAUDE.local.md\n.claude/settings.local.json\n.claude/worktrees/\n.claude/agent-memory-local/\n.env\n';

function pack(instructions) {
  return `# Claude Project pack: Demo App
<!-- Paste these into a Project. -->

## Name
Demo App

## Goal
Print hello.

## Project instructions
<!-- At most 16,000 characters. -->
${instructions}

## Repositories
- In every thread: example/demo-app

## Cloud environment
- Network: Default

## Connectors
- none

## Models
- Threads: sonnet, effort medium
`;
}

const CREATED = {
  'agents-md': {},
  'mcp-json': {},
  'claude-project-pack': {},
  'role-agents': { paths: ['.claude/agents/reviewer.md'] },
};

function manifest() {
  const entries = {};
  for (const e of CATALOG.entries) {
    if (e.tier === 'core') entries[e.id] = { decision: 'created', reason: 'new project' };
    else if (e.tier === 'managed') entries[e.id] = { decision: 'managed', reason: 'Claude Code writes it' };
    else if (e.tier === 'avoid') entries[e.id] = { decision: 'skipped', reason: 'the kit says not to create it' };
    else if (CREATED[e.id]) entries[e.id] = { decision: 'created', reason: 'needed by the demo', ...CREATED[e.id] };
    else entries[e.id] = { decision: 'skipped', reason: 'not needed for the demo app' };
  }
  return { kit: CATALOG.version, project: PROJECT, decided: '2026-12-16', entries };
}

function goodProject() {
  const base = mkdtempSync(join(tmpdir(), 'kit-layout-'));
  const dir = join(base, 'Demo App');
  mkdirSync(join(dir, '.git'), { recursive: true });
  write(dir, 'CLAUDE.md', CLAUDE_MD);
  write(dir, 'CLAUDE.local.md', '# Notes for this PC\n');
  write(dir, 'AGENTS.md', '# Shared agent rules\n');
  write(dir, 'README.md', '# Demo App\n');
  write(dir, 'docs/PROJECT.md', PROJECT_MD);
  write(dir, 'docs/claude-project.md', pack('This project prints hello, in the demo-app repository.'));
  write(dir, `.claude/skills/${PROJECT}/SKILL.md`, SKILL_MD);
  write(dir, '.claude/agents/verifier.md', VERIFIER_MD);
  write(dir, '.claude/agents/reviewer.md', '---\nname: reviewer\ndescription: Reviews.\ntools: Read\n---\nReview.\n');
  write(dir, '.claude/settings.json', JSON.stringify(SETTINGS, null, 2) + '\n');
  write(dir, '.mcp.json', JSON.stringify(MCP, null, 2) + '\n');
  write(dir, '.gitignore', GITIGNORE);
  write(dir, '.claude/kit-layout.json', JSON.stringify(manifest(), null, 2) + '\n');
  return { dir, done: () => rmSync(base, { recursive: true, force: true }) };
}

function editManifest(dir, fn) {
  const path = join(dir, '.claude/kit-layout.json');
  const m = JSON.parse(readFileSync(path, 'utf8'));
  fn(m);
  writeFileSync(path, JSON.stringify(m, null, 2) + '\n', 'utf8');
}

// Builds the good project, applies one change, and expects only `rule` to fail.
function expectOnly(rule, change, opts = {}) {
  const p = goodProject();
  try {
    change(p.dir);
    const { code, report } = runJson(p.dir, ...(opts.args || []));
    assert.equal(code, 1, `expected exit 1; results: ${JSON.stringify(report.results.filter((x) => x.status !== 'PASS'))}`);
    assert.deepEqual(failedRules(report), [rule]);
    if (opts.subject) assert.ok(report.results.some((x) => x.status === 'FAIL' && x.subject === opts.subject), `no FAIL for ${opts.subject}`);
    return report;
  } finally {
    p.done();
  }
}

test('the catalog copy beside the script has 41 entries', () => {
  assert.equal(CATALOG.entries.length, 41);
});

test('a known-good project passes with zero FAIL lines', () => {
  const p = goodProject();
  try {
    const r = run(p.dir);
    assert.equal(r.code, 0, r.out + r.err);
    assert.doesNotMatch(r.out, /^FAIL/m);
    const last = r.out.trim().split('\n').pop();
    assert.equal(last, 'LAYOUT: PASS');
    for (const line of r.out.trim().split('\n').slice(0, -1)) assert.match(line, /^(PASS|FAIL|WARN) {2}\S.* {2}\S/);
  } finally { p.done(); }
});

test('R1: a missing id fails', () => {
  expectOnly('R1', (d) => editManifest(d, (m) => { delete m.entries.readme; }), { subject: 'readme' });
});

test('R1: a null decision fails', () => {
  expectOnly('R1', (d) => editManifest(d, (m) => { m.entries.specs.decision = null; }), { subject: 'specs' });
});

test('R1: an id the catalog does not have fails', () => {
  expectOnly('R1', (d) => editManifest(d, (m) => { m.entries['old-thing'] = { decision: 'skipped', reason: 'dropped from the kit' }; }), { subject: 'old-thing' });
});

test('R2: a core entry skipped fails', () => {
  expectOnly('R2', (d) => editManifest(d, (m) => { m.entries['claude-md'] = { decision: 'skipped', reason: 'trying to skip a core file' }; }), { subject: 'claude-md' });
});

test('R3: a skip with no reason fails', () => {
  expectOnly('R3', (d) => editManifest(d, (m) => { m.entries.rules = { decision: 'skipped' }; }), { subject: 'rules' });
});

test('R4: kept with no file fails', () => {
  expectOnly('R4', (d) => rmSync(join(d, 'README.md')), { subject: 'readme' });
});

test('R4: a when entry with a placeholder path and no paths fails', () => {
  expectOnly('R4', (d) => editManifest(d, (m) => { m.entries.rules = { decision: 'created', reason: 'path rules' }; }), { subject: 'rules' });
});

test('R5: CLAUDE.md of 201 lines fails', () => {
  expectOnly('R5', (d) => write(d, 'CLAUDE.md', CLAUDE_MD + 'x\n'.repeat(201 - CLAUDE_MD.trimEnd().split('\n').length)), { subject: 'CLAUDE.md' });
});

test('R5: CLAUDE.md of exactly 200 lines passes', () => {
  const p = goodProject();
  try {
    write(p.dir, 'CLAUDE.md', CLAUDE_MD + 'x\n'.repeat(200 - CLAUDE_MD.trimEnd().split('\n').length));
    assert.equal(run(p.dir).code, 0);
  } finally { p.done(); }
});

test('R5: no "- Check:" line fails', () => {
  expectOnly('R5', (d) => write(d, 'CLAUDE.md', CLAUDE_MD.replace('- Check: `node --test`', '- Check: `<command>`')), { subject: 'CLAUDE.md' });
});

test('R5: a SKILL.md with no Verify fails', () => {
  expectOnly('R5', (d) => write(d, `.claude/skills/${PROJECT}/SKILL.md`, SKILL_MD.replace('## Verify', '## Checks')));
});

const withChecks = (n) => SKILL_MD.replace(/## Verify[\s\S]*$/, '## Verify\n' + Array.from({ length: n }, (_, i) => `${i + 1}. \`node app.mjs\` prints \`hello\`.`).join('\n') + '\n');

test('R5: a SKILL.md with 3 checks fails', () => {
  expectOnly('R5', (d) => write(d, `.claude/skills/${PROJECT}/SKILL.md`, withChecks(3)));
});

test('R5: a SKILL.md with 10 checks fails', () => {
  expectOnly('R5', (d) => write(d, `.claude/skills/${PROJECT}/SKILL.md`, withChecks(10)));
});

test('R5: a SKILL.md with Verify not last fails', () => {
  expectOnly('R5', (d) => write(d, `.claude/skills/${PROJECT}/SKILL.md`, SKILL_MD + '\n## Notes\n- more\n'));
});

test('R5: a SKILL.md with the wrong name fails', () => {
  expectOnly('R5', (d) => write(d, `.claude/skills/${PROJECT}/SKILL.md`, SKILL_MD.replace(`name: ${PROJECT}`, 'name: other-app')));
});

test('R5: settings.json that does not parse fails', () => {
  expectOnly('R5', (d) => write(d, '.claude/settings.json', '{ "permissions": '), { subject: '.claude/settings.json' });
});

test('R5: settings.json with no deny rule for .env fails', () => {
  const s = structuredClone(SETTINGS);
  s.permissions.deny = ['Read(./secrets/**)'];
  expectOnly('R5', (d) => write(d, '.claude/settings.json', JSON.stringify(s)), { subject: '.claude/settings.json' });
});

test('R5: settings.json with defaultMode auto only warns', () => {
  const p = goodProject();
  try {
    const s = structuredClone(SETTINGS);
    s.permissions.defaultMode = 'auto';
    write(p.dir, '.claude/settings.json', JSON.stringify(s));
    const { code, report } = runJson(p.dir);
    assert.equal(code, 0);
    assert.ok(report.results.some((x) => x.status === 'WARN' && x.subject === '.claude/settings.json'));
  } finally { p.done(); }
});

test('R5: a .gitignore line missing fails', () => {
  expectOnly('R5', (d) => write(d, '.gitignore', GITIGNORE.replace('.claude/worktrees/\n', '')), { subject: '.gitignore' });
});

test('R5: a placeholder under Goal fails', () => {
  expectOnly('R5', (d) => write(d, 'docs/PROJECT.md', PROJECT_MD.replace('- A demo app', '- <What must exist> A demo app')), { subject: 'docs/PROJECT.md' });
});

test('R5: a tools row with no status fails', () => {
  expectOnly('R5', (d) => write(d, 'docs/PROJECT.md', PROJECT_MD.replace('| jq | CLI | reading JSON | missing |', '| jq | CLI | reading JSON | |')), { subject: 'docs/PROJECT.md' });
});

test('R5: Project instructions of 16,001 characters fail, 16,000 pass', () => {
  expectOnly('R5', (d) => write(d, 'docs/claude-project.md', pack('a'.repeat(16001))), { subject: 'docs/claude-project.md' });
  const p = goodProject();
  try {
    write(p.dir, 'docs/claude-project.md', pack('a'.repeat(16000)));
    assert.equal(run(p.dir).code, 0);
  } finally { p.done(); }
});

test('R5: a literal header value in .mcp.json only warns', () => {
  const p = goodProject();
  try {
    write(p.dir, '.mcp.json', JSON.stringify({ mcpServers: { api: { type: 'http', url: 'https://x.example', headers: { Authorization: 'Bearer literal' } } } }));
    const { code, report } = runJson(p.dir);
    assert.equal(code, 0);
    assert.ok(report.results.some((x) => x.status === 'WARN' && x.subject === '.mcp.json'));
  } finally { p.done(); }
});

test('R6: a UTF-16 file fails', () => {
  expectOnly('R6', (d) => writeFileSync(join(d, 'CLAUDE.md'), Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(CLAUDE_MD, 'utf16le')])), { subject: 'CLAUDE.md' });
});

test('R6: a BOM fails', () => {
  expectOnly('R6', (d) => writeFileSync(join(d, '.claude/settings.json'), Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(JSON.stringify(SETTINGS))])), { subject: '.claude/settings.json' });
});

test('R7: a fake secret fails and the match is never printed', () => {
  const fake = 'AKIA' + 'ABCDEFGHIJ234567';
  const p = goodProject();
  try {
    write(p.dir, 'docs/PROJECT.md', PROJECT_MD.replace('- Anything else.', `- Anything else. key ${fake}`));
    const r = run(p.dir);
    assert.equal(r.code, 1);
    assert.match(r.out, /^FAIL {2}docs\/PROJECT\.md {2}R7 .*aws-access-key-id/m);
    assert.ok(!r.out.includes(fake), 'the secret was printed');
    const { report } = runJson(p.dir);
    assert.deepEqual(failedRules(report), ['R7']);
  } finally { p.done(); }
});

test('open items: placeholders left in CLAUDE.md only warn', () => {
  const p = goodProject();
  try {
    write(p.dir, 'CLAUDE.md', CLAUDE_MD + '- Logs: `<path>`\n<!-- <not counted> -->\n');
    const { code, report } = runJson(p.dir);
    assert.equal(code, 0);
    const w = report.results.find((x) => x.subject === 'open items');
    assert.ok(w && w.status === 'WARN' && /^1 /.test(w.message), JSON.stringify(w));
    const at = CLAUDE_MD.split('\n').length;
    assert.ok(w.message.includes(`CLAUDE.md:${at} <path>`), JSON.stringify(w));
    assert.ok(!w.message.includes('not counted'), JSON.stringify(w));
  } finally { p.done(); }
});

test('--init on an empty folder writes every id with a null decision', () => {
  const base = mkdtempSync(join(tmpdir(), 'kit-layout-'));
  const dir = join(base, 'My New_Project');
  mkdirSync(dir);
  try {
    const r = run(dir, '--init');
    assert.equal(r.code, 0, r.err);
    const m = JSON.parse(readFileSync(join(dir, '.claude/kit-layout.json'), 'utf8'));
    assert.equal(m.project, 'my-new-project');
    assert.equal(m.kit, CATALOG.version);
    assert.deepEqual(Object.keys(m.entries).sort(), CATALOG.entries.map((e) => e.id).sort());
    assert.ok(Object.values(m.entries).every((e) => e.decision === null));
    const check = runJson(dir, '--decisions-only');
    assert.equal(check.code, 1);
    assert.deepEqual(failedRules(check.report), ['R1']);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('--init keeps existing decisions and reports a stale id', () => {
  const p = goodProject();
  try {
    editManifest(p.dir, (m) => { delete m.entries.license; m.entries['old-thing'] = { decision: 'skipped', reason: 'gone from the kit' }; });
    const r = run(p.dir, '--init');
    assert.equal(r.code, 0, r.err);
    assert.match(r.out, /^WARN {2}old-thing {2}/m);
    assert.match(r.out, /^INIT: .*1 added, 1 stale/m);
    const m = JSON.parse(readFileSync(join(p.dir, '.claude/kit-layout.json'), 'utf8'));
    assert.equal(m.entries['claude-md'].decision, 'created');
    assert.deepEqual(m.entries['role-agents'].paths, ['.claude/agents/reviewer.md']);
    assert.equal(m.entries.license.decision, null);
    assert.ok(m.entries['old-thing']);
  } finally { p.done(); }
});

test('--decisions-only ignores a missing file', () => {
  const p = goodProject();
  try {
    rmSync(join(p.dir, 'README.md'));
    const r = run(p.dir, '--decisions-only');
    assert.equal(r.code, 0, r.out);
    assert.equal(r.out.trim().split('\n').pop(), 'LAYOUT: PASS');
  } finally { p.done(); }
});

test('usage errors exit 2 and name the path', () => {
  const missing = join(tmpdir(), 'kit-layout-does-not-exist-' + process.pid);
  const a = run(missing);
  assert.equal(a.code, 2);
  assert.ok(a.err.includes(missing));
  const base = mkdtempSync(join(tmpdir(), 'kit-layout-'));
  try {
    const b = run(base);
    assert.equal(b.code, 2);
    assert.match(b.err, /kit-layout\.json/);
    assert.ok(!existsSync(join(base, '.claude')));
  } finally { rmSync(base, { recursive: true, force: true }); }
  const c = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
  assert.equal(c.status, 2);
});
