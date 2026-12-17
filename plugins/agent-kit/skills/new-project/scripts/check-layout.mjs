#!/usr/bin/env node
// Checks that a project folder has a recorded decision for every entry in the kit's layout
// catalog (layout.json, one level up from this script), and that the files it keeps exist and
// hold what the kit requires.
//
//   node check-layout.mjs <project-folder> [--init] [--decisions-only] [--json]
//
//   --init            write .claude/kit-layout.json with every catalog id and "decision": null;
//                     an existing manifest keeps its decisions, gains missing ids, and stale ids
//                     are reported
//   --decisions-only  run rules R1 to R3 only (no file checks)
//   --json            print the results as one JSON object
//
// Output: one line per result, "PASS|FAIL|WARN  <id or file>  <rule> <message>", then
// "LAYOUT: PASS" or "LAYOUT: FAIL (n failed)". Exit 0 pass, 1 fail, 2 usage error or a folder,
// manifest or catalog that can't be read.

import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, basename, isAbsolute, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CATALOG = resolve(HERE, '..', 'layout.json');
const MANIFEST = '.claude/kit-layout.json';
const DECISIONS = ['kept', 'created', 'skipped', 'proposed', 'managed'];
const FITS = {
  core: ['kept', 'created'],
  when: ['kept', 'created', 'skipped', 'proposed'],
  optional: ['kept', 'created', 'skipped', 'proposed'],
  managed: ['managed', 'kept'],
  avoid: ['skipped', 'kept'],
};
const MIN_REASON = 10;
const MAX_CLAUDE_MD_LINES = 200;
const MAX_SKILL_LINES = 500;
const MAX_INSTRUCTIONS = 16000;
const PROJECT_HEADINGS = ['Goal', 'Done means', 'Out of scope', 'Tools and access', 'Needs the owner'];
const PACK_HEADINGS = ['Name', 'Goal', 'Project instructions', 'Repositories', 'Cloud environment', 'Connectors', 'Models'];
const TOOL_STATUSES = ['ready', 'missing', 'needs owner'];
const GITIGNORE_LINES = ['CLAUDE.local.md', '.claude/settings.local.json', '.claude/worktrees/', '.claude/agent-memory-local/', '.env'];
const SECRETS = [
  ['anthropic-api-key', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['github-token', /\bghp_[A-Za-z0-9]{30,}/],
  ['github-fine-grained-token', /\bgithub_pat_[A-Za-z0-9_]{20,}/],
  ['aws-access-key-id', /\bAKIA[0-9A-Z]{16}\b/],
  ['private-key', /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/],
];
// A <placeholder>: "<" then a letter, up to ">" on the same line. Autolinks such as <https://...> don't count.
const PLACEHOLDER = /<(?!https?:|mailto:)[A-Za-z][^<>\n]*>/g;

class UsageError extends Error {}

export function projectName(folder) {
  return basename(resolve(folder)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function loadCatalog() {
  let text;
  try { text = readFileSync(CATALOG, 'utf8'); } catch (err) {
    throw new UsageError(`cannot read the layout catalog ${CATALOG}: ${err.code || err.message}`);
  }
  let catalog;
  try { catalog = JSON.parse(text); } catch (err) {
    throw new UsageError(`the layout catalog ${CATALOG} does not parse as JSON: ${err.message}`);
  }
  if (!Array.isArray(catalog.entries) || catalog.entries.some((e) => !e || typeof e.id !== 'string' || !FITS[e.tier])) {
    throw new UsageError(`the layout catalog ${CATALOG} needs an "entries" array whose items have an "id" and a known "tier"`);
  }
  return catalog;
}

function loadManifest(folder) {
  const path = join(folder, MANIFEST);
  if (!existsSync(path)) return { path, manifest: null };
  let manifest;
  try { manifest = JSON.parse(readFileSync(path, 'utf8').replace(/^﻿/, '')); } catch (err) {
    throw new UsageError(`the manifest ${path} does not parse as JSON: ${err.message}`);
  }
  if (!manifest || typeof manifest !== 'object' || !manifest.entries || typeof manifest.entries !== 'object' || Array.isArray(manifest.entries)) {
    throw new UsageError(`the manifest ${path} needs an "entries" object`);
  }
  return { path, manifest };
}

// ---------- results ----------

function makeResults() {
  const list = [];
  const add = (status, subject, rule, message) => list.push({ status, subject, rule, message });
  return {
    list,
    pass: (s, r, m) => add('PASS', s, r, m),
    fail: (s, r, m) => add('FAIL', s, r, m),
    warn: (s, r, m) => add('WARN', s, r, m),
  };
}

// ---------- text helpers ----------

const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const lines = (s) => {
  const out = s.replace(/\r\n/g, '\n').split('\n');
  if (out.length && out[out.length - 1] === '') out.pop();
  return out;
};

// Lines outside fenced code blocks, as [index, text].
function proseLines(text) {
  const out = [];
  let fence = null;
  lines(text).forEach((line, i) => {
    const m = line.match(/^\s*(```+|~~~+)/);
    if (m) {
      if (!fence) fence = m[1][0];
      else if (m[1][0] === fence) fence = null;
      return;
    }
    if (!fence) out.push([i, line]);
  });
  return out;
}

// "## Heading" sections: [{ title, body }] in order (fenced code ignored when finding headings).
function sections(text) {
  const all = lines(text);
  const heads = proseLines(text).filter(([, l]) => /^##\s+\S/.test(l) && !/^###/.test(l));
  return heads.map(([i, l], k) => {
    const end = k + 1 < heads.length ? heads[k + 1][0] : all.length;
    return { title: l.replace(/^##\s+/, '').trim(), body: all.slice(i + 1, end).join('\n') };
  });
}

function frontmatter(text) {
  const ls = lines(text);
  if (ls[0] !== '---') return null;
  const end = ls.indexOf('---', 1);
  if (end === -1) return null;
  const fields = {};
  let key = null;
  for (const line of ls.slice(1, end)) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) {
      key = m[1];
      const v = m[2].trim();
      fields[key] = /^[>|][-+]?$/.test(v) ? '' : v.replace(/^(['"])(.*)\1$/, '$2');
    } else if (key && /^\s+\S/.test(line)) {
      fields[key] = (fields[key] + ' ' + line.trim().replace(/^-\s*/, '')).trim();
    }
  }
  return fields;
}

const placeholders = (text) => (stripComments(text).match(PLACEHOLDER) || []).length;
// Where each <placeholder> sits: comments are blanked line by line, so line numbers match the file.
const placeholderLines = (text) => {
  const blanked = text.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ''));
  const out = [];
  lines(blanked).forEach((l, i) => {
    for (const m of l.match(PLACEHOLDER) || []) out.push({ line: i + 1, text: m });
  });
  return out;
};

// ---------- rules R1 to R4 ----------

function checkDecisions(catalog, manifest, r) {
  const ids = new Set(catalog.entries.map((e) => e.id));
  const entries = manifest.entries;
  let r1 = 0, r2 = 0, r3 = 0;
  for (const e of catalog.entries) {
    const d = entries[e.id];
    if (d === undefined) { r.fail(e.id, 'R1', 'missing from the manifest'); r1++; continue; }
    if (!d || d.decision === null || d.decision === undefined) { r.fail(e.id, 'R1', 'has no decision'); r1++; continue; }
    if (!DECISIONS.includes(d.decision)) {
      r.fail(e.id, 'R2', `decision "${d.decision}" is not one of ${DECISIONS.join(', ')}`); r2++; continue;
    }
    if (!FITS[e.tier].includes(d.decision)) {
      r.fail(e.id, 'R2', `decision "${d.decision}" does not fit tier "${e.tier}" (allowed: ${FITS[e.tier].join(', ')})`); r2++;
    }
    const needsReason = d.decision === 'skipped' || d.decision === 'proposed' || (e.tier === 'avoid' && d.decision === 'kept');
    if (needsReason && (typeof d.reason !== 'string' || d.reason.trim().length < MIN_REASON)) {
      r.fail(e.id, 'R3', `decision "${d.decision}" needs a reason of at least ${MIN_REASON} characters`); r3++;
    }
  }
  for (const id of Object.keys(entries)) {
    if (!ids.has(id)) { r.fail(id, 'R1', 'is not in the catalog (stale manifest); remove it'); r1++; }
  }
  if (typeof manifest.project !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(manifest.project)) {
    r.fail(MANIFEST, 'R1', '"project" must be the folder name in lowercase letters, digits and hyphens'); r1++;
  }
  if (!r1) r.pass('manifest', 'R1', `all ${catalog.entries.length} catalog ids have a decision`);
  if (!r2) r.pass('manifest', 'R2', 'every decision fits its tier');
  if (!r3) r.pass('manifest', 'R3', 'every skipped, proposed or avoid-kept decision has a reason');
}

function inside(folder, rel) {
  if (isAbsolute(rel)) return false;
  const full = normalize(join(folder, rel));
  return full === normalize(folder) || full.startsWith(normalize(folder) + sep);
}

function checkFiles(catalog, manifest, folder, r) {
  let fails = 0;
  for (const e of catalog.entries) {
    const d = manifest.entries[e.id];
    if (!d || (d.decision !== 'kept' && d.decision !== 'created') || e.path === null) continue;
    const path = e.path.replace(/<project-name>/g, manifest.project);
    const needsList = /<[^>]+>/.test(path) || (e.alsoPaths && e.alsoPaths.length > 0);
    const listed = Array.isArray(d.paths) ? d.paths : [];
    if (d.paths !== undefined && (!Array.isArray(d.paths) || d.paths.some((p) => typeof p !== 'string' || !p.trim()))) {
      r.fail(e.id, 'R4', '"paths" must be an array of relative paths'); fails++; continue;
    }
    if (needsList && listed.length === 0) {
      r.fail(e.id, 'R4', `path ${e.path} names a pattern or several files, so the manifest must list the real "paths"`); fails++; continue;
    }
    const check = needsList ? listed : [path, ...listed.filter((p) => p !== path)];
    for (const p of check) {
      if (!inside(folder, p)) { r.fail(e.id, 'R4', `path ${p} is outside the project folder`); fails++; continue; }
      if (!existsSync(join(folder, p))) { r.fail(e.id, 'R4', `decided "${d.decision}" but ${p} does not exist`); fails++; }
    }
  }
  if (!fails) r.pass('files', 'R4', 'every kept or created path exists');
}

// ---------- rules R5 to R7 ----------

function checkClaudeMd(text, manifest, r, file) {
  const n = lines(text).length;
  if (n > MAX_CLAUDE_MD_LINES) r.fail(file, 'R5', `has ${n} lines; the limit is ${MAX_CLAUDE_MD_LINES}`);
  const check = lines(stripComments(text)).some((l) => {
    const m = l.match(/^- Check:.*?`([^`]+)`/);
    return m && !m[1].includes('<');
  });
  if (!check) r.fail(file, 'R5', 'needs a line starting "- Check:" with a backticked command that holds no <placeholder>');
  if (!/docs[\\/]PROJECT\.md/.test(text)) r.fail(file, 'R5', 'needs a link or path to docs/PROJECT.md');
  const agents = manifest.entries['agents-md'];
  if (agents && (agents.decision === 'kept' || agents.decision === 'created')) {
    if (!lines(text).some((l) => l.trim() === '@AGENTS.md')) r.fail(file, 'R5', 'AGENTS.md is kept, so CLAUDE.md needs a line that is exactly @AGENTS.md');
  }
}

function checkProjectMd(text, r, file) {
  const secs = sections(text);
  for (const h of PROJECT_HEADINGS) {
    if (!secs.some((s) => s.title === h)) r.fail(file, 'R5', `needs the heading "## ${h}"`);
  }
  for (const h of ['Goal', 'Done means']) {
    const s = secs.find((x) => x.title === h);
    if (s && placeholders(s.body)) r.fail(file, 'R5', `"## ${h}" still holds a <placeholder>`);
  }
  const tools = secs.find((s) => s.title === 'Tools and access');
  if (tools) {
    const rows = lines(stripComments(tools.body)).filter((l) => /^\s*\|/.test(l));
    const data = rows.slice(1).filter((l) => !/^\s*\|[\s:|-]+\|?\s*$/.test(l));
    if (data.length === 0) r.fail(file, 'R5', 'the "## Tools and access" table has no rows');
    data.forEach((row, i) => {
      const cells = row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|');
      const status = cells[cells.length - 1].trim().toLowerCase();
      if (!TOOL_STATUSES.includes(status)) r.fail(file, 'R5', `tools row ${i + 1} ends in "${cells[cells.length - 1].trim()}"; the Status cell must hold only one of ${TOOL_STATUSES.join(', ')} (notes go in another column)`);
    });
  }
}

function checkSkill(text, manifest, r, file) {
  const fm = frontmatter(text);
  if (!fm) r.fail(file, 'R5', 'needs YAML frontmatter between --- lines');
  else {
    if (fm.name !== manifest.project) r.fail(file, 'R5', `frontmatter name is "${fm.name ?? ''}"; it must be "${manifest.project}"`);
    if (!fm.description) r.fail(file, 'R5', 'frontmatter description is empty');
  }
  const n = lines(text).length;
  if (n > MAX_SKILL_LINES) r.fail(file, 'R5', `has ${n} lines; the limit is ${MAX_SKILL_LINES}`);
  const secs = sections(text);
  const verify = secs.findIndex((s) => s.title === 'Verify');
  if (verify === -1) { r.fail(file, 'R5', 'needs a "## Verify" section'); return; }
  if (verify !== secs.length - 1) r.fail(file, 'R5', `"## Verify" must be the last ## heading; "## ${secs[secs.length - 1].title}" follows it`);
  const checks = lines(stripComments(secs[verify].body)).filter((l) => /^\d+\.\s+\S/.test(l)).length;
  if (checks < 4 || checks > 9) r.fail(file, 'R5', `"## Verify" holds ${checks} numbered checks; it needs 4 to 9`);
}

function checkVerifier(text, r, file) {
  const fm = frontmatter(text);
  if (!fm) { r.fail(file, 'R5', 'needs YAML frontmatter between --- lines'); return; }
  if (fm.name !== 'verifier') r.fail(file, 'R5', 'frontmatter needs name: verifier');
  if (!fm.description) r.fail(file, 'R5', 'frontmatter needs a description');
  if (!fm.tools) r.fail(file, 'R5', 'frontmatter needs tools');
}

function parseJson(text, r, file) {
  try { return JSON.parse(text); } catch (err) { r.fail(file, 'R5', `does not parse as JSON: ${err.message}`); return undefined; }
}

function checkSettings(text, r, file) {
  const s = parseJson(text, r, file);
  if (s === undefined) return;
  if (!s || typeof s !== 'object') { r.fail(file, 'R5', 'must be a JSON object'); return; }
  if (!s.$schema) r.fail(file, 'R5', 'needs a "$schema" line');
  const deny = s.permissions && Array.isArray(s.permissions.deny) ? s.permissions.deny : [];
  if (!deny.includes('Read(./.env)')) r.fail(file, 'R5', 'permissions.deny must hold "Read(./.env)"');
  const mode = s.permissions && s.permissions.defaultMode;
  if (mode === 'auto' || mode === 'bypassPermissions') r.warn(file, 'R5', `permissions.defaultMode "${mode}" has no effect in project settings`);
}

function checkMcp(text, r, file) {
  const s = parseJson(text, r, file);
  if (s === undefined) return;
  if (!s || typeof s.mcpServers !== 'object' || s.mcpServers === null || Array.isArray(s.mcpServers)) {
    r.fail(file, 'R5', 'needs an "mcpServers" object'); return;
  }
  for (const [name, server] of Object.entries(s.mcpServers)) {
    for (const field of ['env', 'headers']) {
      const obj = server && server[field];
      if (!obj || typeof obj !== 'object') continue;
      for (const [k, v] of Object.entries(obj)) {
        if (typeof v === 'string' && !v.includes('${')) r.warn(file, 'R5', `mcpServers.${name}.${field}.${k} is a literal value; use \${VAR} so no secret is committed`);
      }
    }
  }
}

function checkGitignore(text, r, file) {
  const have = new Set(lines(text).map((l) => l.trim().replace(/^\//, '').replace(/\/$/, '')));
  for (const want of GITIGNORE_LINES) {
    if (!have.has(want.replace(/\/$/, ''))) r.fail(file, 'R5', `needs the line ${want}`);
  }
}

function checkPack(text, r, file) {
  const secs = sections(text);
  for (const h of PACK_HEADINGS) {
    if (!secs.some((s) => s.title === h)) r.fail(file, 'R5', `needs the heading "## ${h}"`);
  }
  const ins = secs.find((s) => s.title === 'Project instructions');
  if (ins) {
    const n = [...stripComments(ins.body).trim()].length;
    if (n > MAX_INSTRUCTIONS) r.fail(file, 'R5', `"## Project instructions" is ${n} characters; the limit is ${MAX_INSTRUCTIONS}`);
  }
}

function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.subarray(2).toString('utf16le');
  if (buf[0] === 0xfe && buf[1] === 0xff) return Buffer.from(buf.subarray(2)).swap16().toString('utf16le');
  return buf.toString('utf8');
}

function encodingProblem(buf) {
  if (buf.length >= 2 && ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff))) return 'is UTF-16 (PowerShell 5.1 > or Out-File); write it as UTF-8';
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return 'starts with a byte order mark; write UTF-8 without a BOM';
  if (buf.includes(0)) return 'holds a NUL byte; write it as UTF-8 text';
  try { new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return 'is not valid UTF-8'; }
  return null;
}

function checkContent(catalog, manifest, folder, r) {
  const skill = `.claude/skills/${manifest.project}/SKILL.md`;
  const targets = [
    ['CLAUDE.md', (t, f) => checkClaudeMd(t, manifest, r, f), true],
    ['docs/PROJECT.md', (t, f) => checkProjectMd(t, r, f), true],
    [skill, (t, f) => checkSkill(t, manifest, r, f), true],
    ['.claude/agents/verifier.md', (t, f) => checkVerifier(t, r, f), false],
    ['.claude/settings.json', (t, f) => checkSettings(t, r, f), false],
    ['.mcp.json', (t, f) => checkMcp(t, r, f), false],
    ['.gitignore', (t, f) => checkGitignore(t, r, f), false],
    ['docs/claude-project.md', (t, f) => checkPack(t, r, f), false],
  ];
  const open = [];
  for (const [file, check, countOpen] of targets) {
    const path = join(folder, file);
    if (!existsSync(path) || !statSync(path).isFile()) continue;
    const buf = readFileSync(path);
    const before = r.list.filter((x) => x.status === 'FAIL').length;
    const enc = encodingProblem(buf);
    if (enc) r.fail(file, 'R6', `${enc}; its content was not checked`);
    const text = decode(buf);
    for (const [name, re] of SECRETS) {
      if (re.test(text)) r.fail(file, 'R7', `holds a string shaped like a secret (${name}); remove it and rotate the secret`);
    }
    if (!enc) {
      check(text.replace(/\r\n/g, '\n'), file);
      if (countOpen) for (const o of placeholderLines(text)) open.push(`${file}:${o.line} ${o.text}`);
    }
    if (r.list.filter((x) => x.status === 'FAIL').length === before) r.pass(file, 'R5', 'content, encoding and secrets checks pass');
  }
  if (open.length) r.warn('open items', 'R5', `${open.length} <placeholder> string${open.length === 1 ? '' : 's'} left (fill each, or reword it if it is command syntax): ${open.join('; ')}`);
}

// ---------- commands ----------

function init(catalog, folder, r) {
  const { path, manifest: old } = loadManifest(folder);
  const manifest = old || {};
  const ids = catalog.entries.map((e) => e.id);
  const entries = {};
  let added = 0;
  for (const id of ids) {
    if (manifest.entries && manifest.entries[id] !== undefined) entries[id] = manifest.entries[id];
    else { entries[id] = { decision: null, reason: '' }; added++; }
  }
  const stale = Object.keys(manifest.entries || {}).filter((id) => !ids.includes(id));
  for (const id of stale) { entries[id] = manifest.entries[id]; r.warn(id, 'init', 'is not in the catalog; remove it or R1 fails'); }
  const out = {
    kit: catalog.version || null,
    project: typeof manifest.project === 'string' && manifest.project ? manifest.project : projectName(folder),
    decided: manifest.decided || today(),
    entries,
  };
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(out, null, 2) + '\n', 'utf8');
  r.pass(MANIFEST, 'init', `${old ? 'updated' : 'wrote'} with ${ids.length} catalog ids (${added} added, ${stale.length} stale)`);
  return { path, ids: ids.length, added, stale };
}

function parseArgs(argv) {
  const opts = { folder: null, init: false, decisionsOnly: false, json: false };
  for (const a of argv) {
    if (a === '--init') opts.init = true;
    else if (a === '--decisions-only') opts.decisionsOnly = true;
    else if (a === '--json') opts.json = true;
    else if (a.startsWith('--')) throw new UsageError(`unknown flag "${a}"`);
    else if (opts.folder) throw new UsageError(`one project folder only; got "${opts.folder}" and "${a}"`);
    else opts.folder = a;
  }
  if (!opts.folder) throw new UsageError('no project folder given');
  if (opts.init && opts.decisionsOnly) throw new UsageError('--init and --decisions-only do not go together');
  return opts;
}

const USAGE = 'Usage: node check-layout.mjs <project-folder> [--init] [--decisions-only] [--json]';

export function main(argv, log = console.log, logErr = console.error) {
  let opts;
  try {
    opts = parseArgs(argv);
    const folder = resolve(opts.folder);
    if (!existsSync(folder) || !statSync(folder).isDirectory()) throw new UsageError(`project folder ${folder} does not exist`);
    const catalog = loadCatalog();
    const r = makeResults();
    if (opts.init) {
      const info = init(catalog, folder, r);
      const last = `INIT: ${MANIFEST} (${info.ids} ids, ${info.added} added, ${info.stale.length} stale)`;
      if (opts.json) log(JSON.stringify({ mode: 'init', folder, manifest: info.path, ids: info.ids, added: info.added, stale: info.stale, results: r.list }, null, 2));
      else { for (const x of r.list) log(`${x.status}  ${x.subject}  ${x.rule} ${x.message}`); log(last); }
      return 0;
    }
    const { path, manifest } = loadManifest(folder);
    if (!manifest) throw new UsageError(`no manifest at ${path}; run with --init first`);
    checkDecisions(catalog, manifest, r);
    if (!opts.decisionsOnly) {
      checkFiles(catalog, manifest, folder, r);
      checkContent(catalog, manifest, folder, r);
    }
    const failed = r.list.filter((x) => x.status === 'FAIL').length;
    const verdict = failed ? `LAYOUT: FAIL (${failed} failed)` : 'LAYOUT: PASS';
    if (opts.json) {
      log(JSON.stringify({ mode: opts.decisionsOnly ? 'decisions-only' : 'full', folder, kit: catalog.version || null, project: manifest.project ?? null, results: r.list, failed, verdict }, null, 2));
    } else {
      for (const x of r.list) log(`${x.status}  ${x.subject}  ${x.rule} ${x.message}`);
      log(verdict);
    }
    return failed ? 1 : 0;
  } catch (err) {
    if (err instanceof UsageError) {
      logErr(`ERROR  ${err.message}`);
      logErr(USAGE);
      return 2;
    }
    throw err;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
