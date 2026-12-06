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
//   5. if this push changed .github/update.json (a release note), emails every buyer about it: once
//      per buyer per note id, in Bangla for content-os-bd and English for content-os
// Buyers always download the current zip from their portal, so publishing is all an update needs.
// Pushes without a new release note update the zip quietly, so a busy day is not a dozen emails.
//
//   --no-announce   publish, but email nobody
//   --force         publish even when this commit is already live
//   --test-to <email>  send the release note to that one address only (still publishes)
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
const arg = (name) =>
  process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null;
const REF_ARG = arg('--ref');
const TEST_TO = arg('--test-to');
const ANNOUNCE = !process.argv.includes('--no-announce');
const NOTE = '.github/update.json';
const LANG = { 'content-os': 'en', 'content-os-bd': 'bn' };
const GUIDE = {
  en: 'https://shimanto.xyz/content-os/guides#updates',
  bn: 'https://shimanto.xyz/content-os/bn/guides#updates',
};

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
const tryGit = (...args) => {
  try {
    return git(...args);
  } catch {
    return null;
  }
};

/**
 * The release note to email, if this publish brings a new one: .github/update.json at `ref`, when it
 * changed since `previous` (the commit buyers had), or in this commit when that one is unknown.
 */
function releaseNote(ref, previous) {
  const known = previous && tryGit('cat-file', '-e', `${previous}^{commit}`) !== null;
  const changed = known
    ? tryGit('diff', '--name-only', previous, ref, '--', NOTE)
    : tryGit('diff', '--name-only', `${ref}^`, ref, '--', NOTE);
  if (!changed) return null;
  const raw = tryGit('show', `${ref}:${NOTE}`);
  if (!raw) return null;
  const note = JSON.parse(raw);
  if (!note.id || !note.en) throw new Error(`${NOTE} needs at least "id" and "en"`);
  return note;
}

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
// .content-os-version tells the app which version it is, so its Update button knows when to update
const stamp = JSON.stringify({ version, sha });
git(
  'archive',
  '--format=zip',
  '--prefix=content-os/',
  `--add-virtual-file=content-os/.content-os-version:${stamp}`,
  '-o',
  zip,
  ref,
);
const size = statSync(zip).size;
console.log(`Built ${basename(zip)} (${(size / 1048576).toFixed(1)} MB) from ${ref} ${sha}`);

try {
  if (DRY) {
    console.log(`Dry run: would publish version "${version}" to ${PRODUCTS.join(', ')}`);
    process.exit(0);
  }

  // Already live (the push hook and the GitHub workflow both publish the same commit): nothing to do
  const all = await call('GET', '/admin/products');
  const live = await Promise.all(
    PRODUCTS.map((slug) => {
      const row = all.find((p) => p.slug === slug);
      return row ? call('GET', `/admin/products/${row.id}`) : null;
    }),
  );
  if (
    !process.argv.includes('--force') &&
    live.every((p) => p?.files.some((f) => f.label === LABEL && f.version === version))
  ) {
    console.log(`${version} is already what buyers download. Nothing to do (--force to redo).`);
    rmSync(dir, { recursive: true, force: true });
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
  const replaced = new Set();
  let previous = null;
  for (const slug of PRODUCTS) {
    const row = all.find((p) => p.slug === slug);
    if (!row) throw new Error(`No product with the slug "${slug}"`);
    const product = await call('GET', `/admin/products/${row.id}`);
    const kept = product.files.filter((f) => f.label !== LABEL);
    for (const f of product.files)
      if (f.label === LABEL && f.mediaId !== media.id) {
        replaced.add(f.mediaId);
        previous ??= f.version?.split('·')[1]?.trim() || null;
      }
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

  // 5. Tell the buyers, when this push brings a release note
  if (ANNOUNCE) {
    const note = releaseNote(ref, previous);
    if (!note) console.log(`No new ${NOTE}, so no update email this time.`);
    for (const slug of note ? PRODUCTS : []) {
      const row = all.find((p) => p.slug === slug);
      const lang = LANG[slug] ?? 'en';
      const text = note[lang] ?? note.en;
      try {
        const result = await call('POST', `/admin/products/${row.id}/announce-update`, {
          key: note.id,
          lang: note[lang] ? lang : 'en',
          subject: text.subject,
          heading: text.heading,
          intro: text.intro,
          highlights: text.highlights ?? [],
          version,
          ...(note.video
            ? {
                video: {
                  url: note.video.url,
                  imageUrl: note.video.imageUrl,
                  ...(text.caption ? { caption: text.caption } : {}),
                },
              }
            : {}),
          guideUrl: GUIDE[lang],
          ...(TEST_TO ? { testTo: TEST_TO } : {}),
        });
        console.log(
          `${slug}: update "${note.id}" emailed to ${result.sent} of ${result.recipients} buyers` +
            (result.skipped ? ` (${result.skipped} already had it)` : ''),
        );
      } catch (e) {
        console.warn(`${slug}: the update email did not go out: ${e.message}`);
      }
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
