#!/usr/bin/env node
/* global process, console, fetch, FormData, Blob */
/* eslint-disable no-console -- a command-line tool: its output is the point */
// Publishes the latest Content OS to the store as the file buyers download (stored privately in R2).
//
//   node scripts/publish-contentos.mjs            zip origin/main of the Content OS repo and publish it
//   node scripts/publish-contentos.mjs --dry-run  build the zip and show what would change, upload nothing
//   node scripts/publish-contentos.mjs --ref <sha> publish that commit (the Content OS pre-push hook uses this)
//
// What it does, every run:
//   1. fetches the Content OS repository and zips the default branch (tracked files only, so nothing
//      ignored such as .env, node_modules or renders can leak), under a top folder `content-os/`
//   2. uploads the zip once (admin API → private R2 storage)
//   3. on every Content OS product, swaps the file labelled LABEL for the new one, and makes sure the
//      product is delivered as a download (not a GitHub invitation)
//   4. removes the previous zip from storage once no product uses it
// Buyers always download the current zip from their portal, so publishing is all an update needs.
//
// Needs SHIMANTO_API_KEY (an admin API key, sxk_…). Read from the environment, else from
// ~/.config/api-keys/keys.env. Never printed.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import { mkdtempSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const REPO = process.env.CONTENTOS_REPO ?? join(homedir(), 'X Development', 'contentos-ui');
const BRANCH = process.env.CONTENTOS_BRANCH ?? 'main';
const PRODUCTS = (process.env.CONTENTOS_PRODUCTS ?? 'content-os,content-os-bd').split(',');
const LABEL = 'Content OS';
const API = `${(process.env.SHIMANTO_API_URL ?? 'https://api.shimanto.xyz').replace(/\/+$/, '')}/v1`;
const DRY = process.argv.includes('--dry-run');
const REF_ARG = process.argv.includes('--ref')
  ? process.argv[process.argv.indexOf('--ref') + 1]
  : null;

function apiKey() {
  if (process.env.SHIMANTO_API_KEY) return process.env.SHIMANTO_API_KEY;
  const file = join(homedir(), '.config', 'api-keys', 'keys.env');
  if (existsSync(file)) {
    const line = readFileSync(file, 'utf8')
      .split('\n')
      .find((l) => /^\s*(export\s+)?SHIMANTO_API_KEY=/.test(l));
    if (line)
      return line
        .split('=')
        .slice(1)
        .join('=')
        .trim()
        .replace(/^['"]|['"]$/g, '');
  }
  throw new Error('SHIMANTO_API_KEY is not set (environment or ~/.config/api-keys/keys.env)');
}

async function call(method, path, body) {
  const headers = { Authorization: `Bearer ${KEY}` };
  let payload;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${API}${path}`, { method, headers, body: payload });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}

const git = (...args) => execFileSync('git', ['-C', REPO, ...args], { encoding: 'utf8' }).trim();

const KEY = DRY ? null : apiKey();

// 1. The zip
if (!existsSync(join(REPO, '.git'))) throw new Error(`Not a git repository: ${REPO}`);
if (!REF_ARG) git('fetch', '--quiet', 'origin', BRANCH);
const ref = REF_ARG ?? `origin/${BRANCH}`;
const sha = git('rev-parse', '--short', ref);
const date = git('log', '-1', '--format=%cs', ref);
const version = `${date} · ${sha}`;
const dir = mkdtempSync(join(tmpdir(), 'contentos-'));
const zip = join(dir, `content-os-${date}-${sha}.zip`);
git('archive', '--format=zip', '--prefix=content-os/', '-o', zip, ref);
const size = statSync(zip).size;
console.log(`Built ${basename(zip)} (${(size / 1048576).toFixed(1)} MB) from ${ref} ${sha}`);

try {
  if (DRY) {
    console.log(`Dry run: would publish version "${version}" to ${PRODUCTS.join(', ')}`);
    process.exit(0);
  }

  // 2. Upload once
  const form = new FormData();
  form.append('file', new Blob([readFileSync(zip)], { type: 'application/zip' }), basename(zip));
  form.append('label', LABEL);
  form.append('version', version);
  const media = await call('POST', '/admin/files', form);
  console.log(`Uploaded ${media.id}`);

  // 3. Point every product at it
  const all = await call('GET', '/admin/products');
  const replaced = new Set();
  for (const slug of PRODUCTS) {
    const row = all.find((p) => p.slug === slug);
    if (!row) throw new Error(`No product with the slug "${slug}"`);
    const product = await call('GET', `/admin/products/${row.id}`);
    const kept = product.files.filter((f) => f.label !== LABEL);
    for (const f of product.files)
      if (f.label === LABEL && f.mediaId !== media.id) replaced.add(f.mediaId);
    await call('PATCH', `/admin/products/${row.id}`, {
      files: [
        { mediaId: media.id, label: LABEL, version },
        ...kept.map((f) => ({
          mediaId: f.mediaId,
          label: f.label,
          ...(f.version ? { version: f.version } : {}),
        })),
      ],
      deliverFiles: true,
      deliverGithub: false,
    });
    console.log(`${slug}: now downloads ${version}`);
  }

  // 4. Remove the old zip(s) no product uses any more
  for (const id of replaced) {
    const file = await call('GET', `/admin/files/${id}`);
    if (file.products?.length) continue;
    await call('DELETE', `/admin/files/${id}`).then(
      () => console.log(`Removed the previous zip ${id}`),
      (e) => console.warn(`Kept the previous zip ${id}: ${e.message}`),
    );
  }
  console.log('Done. Buyers get this version from their portal downloads.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
