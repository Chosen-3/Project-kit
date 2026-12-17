// Tests for tools/sync-kit.mjs. They work on temp copies of kit/KIT.md and kit/layout.json,
// never on the repo's own files. Run: node --test tests/*.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCatalog, renderKit, START, END, PLUGIN_DIR } from '../tools/sync-kit.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(ROOT, 'tools/sync-kit.mjs');
const CATALOG = JSON.parse(readFileSync(join(ROOT, 'kit/layout.json'), 'utf8'));

function sync(root, ...args) {
  const p = spawnSync(process.execPath, [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });
  return { code: p.status, out: p.stdout + p.stderr };
}

function tempTree() {
  const root = mkdtempSync(join(tmpdir(), 'kit-sync-'));
  mkdirSync(join(root, 'kit'));
  copyFileSync(join(ROOT, 'kit/KIT.md'), join(root, 'kit/KIT.md'));
  copyFileSync(join(ROOT, 'kit/layout.json'), join(root, 'kit/layout.json'));
  return { root, done: () => rmSync(root, { recursive: true, force: true }) };
}

const broken = (fn) => { const c = structuredClone(CATALOG); fn(c); return c; };

test('the repo catalog is valid and has 41 entries', () => {
  assert.deepEqual(validateCatalog(CATALOG), []);
  assert.equal(CATALOG.entries.length, 41);
});

test('a duplicate id fails validation', () => {
  const p = validateCatalog(broken((c) => { c.entries[1].id = c.entries[0].id; }));
  assert.ok(p.some((x) => /duplicate id/.test(x)), p.join('\n'));
});

test('a bad tier fails validation', () => {
  const p = validateCatalog(broken((c) => { c.entries[0].tier = 'sometimes'; }));
  assert.ok(p.some((x) => /tier "sometimes"/.test(x)), p.join('\n'));
});

test('a bad tag fails validation', () => {
  const p = validateCatalog(broken((c) => { c.entries[0].tag = 'checked last week'; }));
  assert.ok(p.some((x) => /tag/.test(x)), p.join('\n'));
});

test('an unknown source key fails validation', () => {
  const p = validateCatalog(broken((c) => { c.entries[0].sources = ['no-such-page']; }));
  assert.ok(p.some((x) => /source "no-such-page"/.test(x)), p.join('\n'));
});

test('a bad effect value and a null path without where fail validation', () => {
  const p = validateCatalog(broken((c) => { c.entries[0].effect.cloud = 'maybe'; c.entries[1].path = null; delete c.entries[1].where; }));
  assert.ok(p.some((x) => /effect\.cloud/.test(x)), p.join('\n'));
  assert.ok(p.some((x) => /"where"/.test(x)), p.join('\n'));
});

test('an invalid catalog makes the script exit 1 and change nothing', () => {
  const t = tempTree();
  try {
    writeFileSync(join(t.root, 'kit/layout.json'), JSON.stringify(broken((c) => { c.entries[2].tier = 'bad'; })), 'utf8');
    const before = readFileSync(join(t.root, 'kit/KIT.md'), 'utf8');
    const r = sync(t.root);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /INVALID {2}.*tier "bad"/);
    assert.equal(readFileSync(join(t.root, 'kit/KIT.md'), 'utf8'), before);
  } finally { t.done(); }
});

test('missing markers are an error', () => {
  assert.throws(() => renderKit('# Kit\nno markers\n', CATALOG), /markers/);
  assert.throws(() => renderKit(`${END}\n${START}\n`, CATALOG), /markers/);
});

test('the table has one block per group, in catalog order, with every entry', () => {
  const out = renderKit(`a\n${START}\n${END}\nb\n`, CATALOG);
  const groups = [...new Set(CATALOG.entries.map((e) => e.group))];
  const found = [...out.matchAll(/^### (.+)$/gm)].map((m) => m[1]);
  assert.deepEqual(found, groups);
  const rows = out.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| File') && !l.startsWith('| ---'));
  assert.equal(rows.length, CATALOG.entries.length);
  assert.match(out, /yes \/ part \/ no\. A cloud session on one repository applies/);
  assert.match(out, /\[checked 2026-12-16, \[memory\]\(https:\/\/code\.claude\.com\/docs\/en\/memory\)/);
});

test('--check exits 0 on a synced tree and 1 after KIT.md or the catalog changes', () => {
  const t = tempTree();
  try {
    assert.equal(sync(t.root).code, 0);
    // The script writes the copy with LF line endings; a Windows checkout of the source can hold CRLF.
    const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
    assert.equal(lf(join(t.root, PLUGIN_DIR, 'layout.json')), lf(join(t.root, 'kit/layout.json')));
    const ok = sync(t.root, '--check');
    assert.equal(ok.code, 0, ok.out);

    const kit = join(t.root, 'kit/KIT.md');
    writeFileSync(kit, readFileSync(kit, 'utf8') + '\nA new line.\n', 'utf8');
    const a = sync(t.root, '--check');
    assert.equal(a.code, 1);
    assert.match(a.out, /STALE {2}plugins\/project-kit\/skills\/new-project\/KIT\.md/);
    assert.doesNotMatch(a.out, /STALE {2}kit\/KIT\.md/);

    assert.equal(sync(t.root).code, 0);
    const cat = join(t.root, 'kit/layout.json');
    const c = JSON.parse(readFileSync(cat, 'utf8'));
    c.entries[0].purpose = 'Changed purpose.';
    writeFileSync(cat, JSON.stringify(c, null, 2) + '\n', 'utf8');
    const b = sync(t.root, '--check');
    assert.equal(b.code, 1);
    assert.match(b.out, /STALE {2}kit\/KIT\.md/);
    assert.match(b.out, /STALE {2}plugins\/project-kit\/skills\/new-project\/layout\.json/);
  } finally { t.done(); }
});

test('an unknown argument exits 2', () => {
  const p = spawnSync(process.execPath, [SCRIPT, '--nope'], { encoding: 'utf8' });
  assert.equal(p.status, 2);
});
