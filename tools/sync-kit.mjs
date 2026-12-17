#!/usr/bin/env node
// Keeps the generated and copied kit files in step.
//
//   node tools/sync-kit.mjs            validate kit/layout.json, render its table into kit/KIT.md,
//                                      copy KIT.md and layout.json into the project-kit plugin
//   node tools/sync-kit.mjs --check    change nothing; exit 1 and name each file that would change
//   --root <dir>                       work on another copy of the repo (tests use this)
//
// Exit codes: 0 in step (or synced), 1 a validation error or (with --check) a file out of step,
// 2 a usage error or a file that can't be read.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const START = '<!-- layout:start -->';
export const END = '<!-- layout:end -->';
export const PLUGIN_DIR = 'plugins/project-kit/skills/new-project';
const EFFECTS = ['yes', 'no', 'part', 'on demand', 'unknown'];
const PLACES = ['local', 'cloud', 'thread'];
const TAG = /^(checked|reasoned) \d{4}-\d{2}-\d{2}$/;
const REQUIRED = ['id', 'group', 'tier', 'when', 'purpose', 'git'];

class UsageError extends Error {}

// Returns a list of problems, each naming the entry and the rule it breaks. Empty means valid.
export function validateCatalog(catalog) {
  const problems = [];
  if (!catalog || typeof catalog !== 'object') return ['catalog: not a JSON object'];
  for (const key of ['tiers', 'sources']) {
    if (!catalog[key] || typeof catalog[key] !== 'object' || Array.isArray(catalog[key])) {
      problems.push(`catalog: "${key}" must be an object`);
    }
  }
  if (!Array.isArray(catalog.entries) || catalog.entries.length === 0) {
    problems.push('catalog: "entries" must be a non-empty array');
    return problems;
  }
  const tiers = catalog.tiers || {};
  const sources = catalog.sources || {};
  const seen = new Set();
  catalog.entries.forEach((e, i) => {
    const name = e && typeof e.id === 'string' ? e.id : `entries[${i}]`;
    if (!e || typeof e !== 'object') { problems.push(`${name}: not an object`); return; }
    for (const field of REQUIRED) {
      if (typeof e[field] !== 'string' || e[field].trim() === '') problems.push(`${name}: "${field}" must be a non-empty string`);
    }
    if (typeof e.id === 'string') {
      if (seen.has(e.id)) problems.push(`${name}: duplicate id`);
      seen.add(e.id);
    }
    if (typeof e.tier === 'string' && !Object.hasOwn(tiers, e.tier)) {
      problems.push(`${name}: tier "${e.tier}" is not a key of "tiers" (${Object.keys(tiers).join(', ')})`);
    }
    if (!Array.isArray(e.sources) || e.sources.length === 0) {
      problems.push(`${name}: "sources" must be a non-empty array`);
    } else {
      for (const s of e.sources) if (!Object.hasOwn(sources, s)) problems.push(`${name}: source "${s}" is not in the "sources" map`);
    }
    if (typeof e.tag !== 'string' || !TAG.test(e.tag)) {
      problems.push(`${name}: tag ${JSON.stringify(e.tag)} must be "checked YYYY-MM-DD" or "reasoned YYYY-MM-DD"`);
    }
    if (!e.effect || typeof e.effect !== 'object') {
      problems.push(`${name}: "effect" must be an object with ${PLACES.join(', ')}`);
    } else {
      for (const p of PLACES) {
        if (!EFFECTS.includes(e.effect[p])) problems.push(`${name}: effect.${p} ${JSON.stringify(e.effect[p])} must be one of ${EFFECTS.join(', ')}`);
      }
    }
    if (e.path === null) {
      if (typeof e.where !== 'string' || e.where.trim() === '') problems.push(`${name}: "path" is null, so "where" must be a non-empty string`);
    } else if (typeof e.path !== 'string' || e.path.trim() === '') {
      problems.push(`${name}: "path" must be a string or null`);
    }
    if (e.alsoPaths !== undefined && (!Array.isArray(e.alsoPaths) || e.alsoPaths.some((p) => typeof p !== 'string'))) {
      problems.push(`${name}: "alsoPaths" must be an array of strings`);
    }
    if (e.effectNote !== undefined && typeof e.effectNote !== 'string') problems.push(`${name}: "effectNote" must be a string`);
  });
  return problems;
}

const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/</g, '\\<').replace(/\r?\n/g, ' ');
const code = (s) => '`' + String(s).replace(/\|/g, '\\|') + '`';

function fileCell(e) {
  if (e.path === null) return cell(e.where);
  let out = code(e.path);
  if (e.alsoPaths && e.alsoPaths.length) out += ' (also ' + e.alsoPaths.map(code).join(', ') + ')';
  return out;
}

function effectCell(e) {
  const base = PLACES.map((p) => e.effect[p]).join(' / ');
  return e.effectNote ? `${base}. ${cell(e.effectNote)}` : base;
}

function tagCell(e, sources) {
  const links = e.sources.map((s) => `[${s}](${sources[s]})`).join(', ');
  return `[${e.tag}, ${links}]`;
}

// The markdown that goes between the markers: one table per group, in catalog order.
export function renderTable(catalog) {
  const groups = [];
  for (const e of catalog.entries) {
    let g = groups.find((x) => x.name === e.group);
    if (!g) { g = { name: e.group, entries: [] }; groups.push(g); }
    g.entries.push(e);
  }
  const out = [
    '<!-- Generated from kit/layout.json by tools/sync-kit.mjs. Edit layout.json, then run the script; never edit between the markers. -->',
    '',
  ];
  for (const g of groups) {
    out.push(`### ${g.name}`, '');
    out.push('| File | Tier | When | What it is for | Git | Takes effect (local / cloud / thread) | Tag |');
    out.push('| --- | --- | --- | --- | --- | --- | --- |');
    for (const e of g.entries) {
      out.push(`| ${fileCell(e)} | ${e.tier} | ${cell(e.when)} | ${cell(e.purpose)} | ${e.git} | ${effectCell(e)} | ${tagCell(e, catalog.sources)} |`);
    }
    out.push('');
  }
  return out.join('\n');
}

const lf = (s) => s.replace(/\r\n/g, '\n');

// KIT.md text with the table replaced. Throws when a marker is missing or out of order.
export function renderKit(kitText, catalog) {
  const text = lf(kitText);
  const a = text.indexOf(START);
  const b = text.indexOf(END);
  if (a === -1 || b === -1 || b < a) {
    throw new Error(`kit/KIT.md: markers ${START} and ${END} must both be present, in that order`);
  }
  if (text.indexOf(START, a + 1) !== -1 || text.indexOf(END, b + 1) !== -1) {
    throw new Error('kit/KIT.md: each layout marker must appear exactly once');
  }
  return text.slice(0, a + START.length) + '\n' + renderTable(catalog) + '\n' + text.slice(b);
}

function readText(path) {
  try { return readFileSync(path, 'utf8'); } catch (err) {
    throw new UsageError(`cannot read ${path}: ${err.code || err.message}`);
  }
}

// Works out what every managed file should hold. Returns { problems, files: [{path, want, have}] }.
export function plan(root) {
  const catalogPath = join(root, 'kit/layout.json');
  const kitPath = join(root, 'kit/KIT.md');
  const catalogText = readText(catalogPath);
  let catalog;
  try { catalog = JSON.parse(catalogText); } catch (err) {
    return { problems: [`kit/layout.json: does not parse as JSON: ${err.message}`], files: [] };
  }
  const problems = validateCatalog(catalog);
  if (problems.length) return { problems, files: [] };
  const kitText = readText(kitPath);
  const kit = renderKit(kitText, catalog);
  const catalogOut = lf(catalogText);
  const read = (p) => (existsSync(p) ? lf(readFileSync(p, 'utf8')) : null);
  const files = [
    { rel: 'kit/KIT.md', want: kit },
    { rel: `${PLUGIN_DIR}/KIT.md`, want: kit },
    { rel: `${PLUGIN_DIR}/layout.json`, want: catalogOut },
  ].map((f) => ({ ...f, path: join(root, f.rel), have: read(join(root, f.rel)) }));
  return { problems: [], files };
}

function parseArgs(argv) {
  const opts = { check: false, root: resolve(dirname(fileURLToPath(import.meta.url)), '..') };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') opts.check = true;
    else if (a === '--root') {
      if (!argv[i + 1]) throw new UsageError('--root needs a folder');
      opts.root = resolve(argv[++i]);
    } else throw new UsageError(`unknown argument "${a}". Usage: node tools/sync-kit.mjs [--check] [--root <dir>]`);
  }
  return opts;
}

export function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
    const { problems, files } = plan(opts.root);
    if (problems.length) {
      for (const p of problems) console.error(`INVALID  ${p}`);
      console.error(`SYNC: FAIL (${problems.length} catalog problem${problems.length === 1 ? '' : 's'})`);
      return 1;
    }
    const stale = files.filter((f) => f.have !== f.want);
    if (opts.check) {
      for (const f of stale) console.log(`STALE  ${f.rel}  would change`);
      console.log(stale.length ? `SYNC: FAIL (${stale.length} file${stale.length === 1 ? '' : 's'} out of step)` : 'SYNC: PASS (in step)');
      return stale.length ? 1 : 0;
    }
    for (const f of stale) {
      mkdirSync(dirname(f.path), { recursive: true });
      writeFileSync(f.path, f.want, 'utf8');
      console.log(`WROTE  ${f.rel}`);
    }
    console.log(`SYNC: DONE (${stale.length} file${stale.length === 1 ? '' : 's'} written)`);
    return 0;
  } catch (err) {
    if (err instanceof UsageError) { console.error(`ERROR  ${err.message}`); return 2; }
    console.error(`ERROR  ${err.message}`);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
