#!/usr/bin/env node
// SPDX-License-Identifier: MIT
/** Search the local OpenAssets catalog. Only fetch needs the network. */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const catalog = JSON.parse(await readFile(new URL('../catalog.json', import.meta.url), 'utf8'));
const assetsById = new Map(catalog.assets.map(asset => [asset.id, asset]));

const help = `OpenAssets · CC0 game art, 3D models and audio from Ant Games
${catalog.library}

node tools/assets.mjs packs [--genre fantasy] [--type sprite] [--json]
node tools/assets.mjs search [words] [--genre sci-fi] [--type model] [--limit 10] [--json]
node tools/assets.mjs show <pack/item> [--json]
node tools/assets.mjs fetch <pack/item> [...] --out <directory> [--json]

Search filters include --format glb, --max-kb 500, --max-triangles 20000,
--min-width 1024, --transparent, --no-draco, --max-seconds 2.
Run packs to see available genre and type pairs. Search works offline.
Fetch processes each distinct ID once, in the order supplied.
All catalog assets are CC0 1.0 Universal. See LICENSE.txt or
${catalog.repository}/blob/main/LICENSE.txt`;

function parse(args) {
  const values = [];
  const flags = {};
  const switches = ['json', 'transparent', 'no-draco'];
  const numeric = ['limit', 'max-kb', 'min-width', 'max-triangles', 'max-seconds'];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!arg.startsWith('--')) {
      values.push(arg);
      continue;
    }
    const key = arg.slice(2);
    if (switches.includes(key)) {
      flags[key] = true;
      continue;
    }
    if (!['genre', 'type', 'format', 'out', ...numeric].includes(key)) {
      throw new Error('Unknown option ' + arg);
    }
    const value = args[++i];
    if (!value || value.startsWith('--')) throw new Error('Missing value for ' + arg);
    if (numeric.includes(key)) {
      const number = Number(value);
      if (!Number.isFinite(number) || number <= 0 || (key === 'limit' && !Number.isInteger(number))) {
        throw new Error('Invalid number for ' + arg);
      }
      flags[key] = number;
    } else {
      flags[key] = value;
    }
  }
  return { values, flags };
}

const normalize = text => String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const compact = text => normalize(text).replaceAll(' ', '');

function matchingPacks({ genre, type }) {
  const genreKey = genre && compact(genre);
  const typeKey = type && compact(type);
  return catalog.collections.filter(pack =>
    (!genre || compact(pack.genre) === genreKey) &&
    (!type || compact(pack.type) === typeKey || compact(pack.category) === typeKey)
  );
}

function meetsConstraints(asset, flags) {
  if (flags.format && compact(asset.format) !== compact(flags.format)) return false;
  if (flags.transparent && !asset.alpha) return false;
  if (flags['no-draco'] && asset.extensions?.includes('KHR_draco_mesh_compression')) return false;
  if (flags['min-width'] && !(asset.width >= flags['min-width'])) return false;
  if (flags['max-kb'] && asset.bytes > flags['max-kb'] * 1000) return false;
  if (flags['max-triangles'] && !(asset.triangles <= flags['max-triangles'])) return false;
  if (flags['max-seconds'] && !(asset.seconds <= flags['max-seconds'])) return false;
  return true;
}

function relevance(asset, tokens, query) {
  if (!tokens.length) return 0;
  // Every token must match. Exact words outrank prefixes, with names weighted highest.
  const fields = [
    asset.name,
    asset.tags.join(' '),
    [asset.genre, asset.type, asset.format, asset.id].join(' '),
    asset.description,
  ].map(text => normalize(text).split(' '));

  let score = compact(asset.name) === query ? 30 : 0;
  for (const token of tokens) {
    let best = 0;
    for (const [i, words] of fields.entries()) {
      if (words.includes(token)) {
        best = 10 - 2 * i;
        break;
      }
      if (words.some(word => word.startsWith(token))) best = Math.max(best, 3 - i);
    }
    if (!best) return -1;
    score += best;
  }
  return score;
}

export function search(words, flags = {}) {
  const tokens = normalize(words).split(' ').filter(Boolean);
  const query = tokens.join('');
  const packs = new Set(matchingPacks(flags).map(pack => pack.id));
  const matches = [];
  for (const asset of catalog.assets) {
    if (!packs.has(asset.id.split('/')[0]) || !meetsConstraints(asset, flags)) continue;
    const score = relevance(asset, tokens, query);
    if (score >= 0) matches.push({ asset, score });
  }
  return matches
    .sort((a, b) => b.score - a.score || a.asset.bytes - b.asset.bytes)
    .slice(0, flags.limit ?? 10)
    .map(match => match.asset);
}

function getAsset(id) {
  const asset = assetsById.get(id);
  if (!asset) throw new Error('Unknown ID ' + id);
  return asset;
}

function verified(data, asset) {
  return data.length === asset.bytes && createHash('sha256').update(data).digest('hex') === asset.sha256;
}

async function getFile(asset, directory) {
  const { id, format, url, bytes, sha256, licenseId, license } = asset;
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id) ||
      !/^(glb|png|webp|jpg|mp3|wav|ogg|hdr)$/.test(format) ||
      url !== `https://openassets.antgames.ai/files/${id}.${format}`) {
    throw new Error('Invalid asset address');
  }

  const dest = path.resolve(directory, id.replace('/', '--') + '.' + format);
  const { name: licenseName, legalcode } = catalog.licenses[licenseId];
  const details = { id, path: dest, bytes, sha256, licenseId, license, licenseName, legalcode };
  try {
    const existing = await readFile(dest);
    if (!verified(existing, asset)) throw new Error('Refusing to overwrite ' + dest);
    return { ...details, status: 'verified' };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(180000) });
  if (!response.ok) throw new Error(url + ' returned HTTP ' + response.status);
  const data = Buffer.from(await response.arrayBuffer());
  if (!verified(data, asset)) throw new Error('Checksum failed for ' + id);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, data, { flag: 'wx' });
  return { ...details, status: 'downloaded' };
}

export async function main([command, ...args]) {
  if (!command || command === 'help' || command === '--help') {
    console.log(help);
    return;
  }
  const { values, flags } = parse(args);
  function print(rows, format) {
    console.log(flags.json ? JSON.stringify(rows) : rows.map(format).join('\n') || 'No matches.');
  }

  switch (command) {
    case 'packs':
      return print(matchingPacks(flags), pack =>
        `${pack.id}  ${pack.genre} / ${pack.category}  ${pack.count} ${pack.count === 1 ? 'file' : 'files'}  ${pack.manifest}`);
    case 'search':
      return print(search(values.join(' '), flags), asset =>
        `${asset.id}  ${asset.name}  ${asset.format}  ${asset.bytes} bytes  ${asset.licenseId}\n  ${asset.description}\n  ${asset.url}`);
    case 'show':
      if (values.length !== 1) throw new Error('Supply an asset ID');
      console.log(JSON.stringify(getAsset(values[0]), null, flags.json ? 0 : 2));
      return;
    case 'fetch': {
      if (!values.length) throw new Error('Supply an asset ID');
      // Resolve the whole request before writing any files.
      const assets = Array.from(new Set(values), getAsset);
      if (!flags.out) throw new Error('Provide --out <directory>');
      const results = [];
      for (const asset of assets) results.push(await getFile(asset, flags.out));
      return print(results, file => `${file.status} ${file.path}\n  ${file.licenseName} ${file.legalcode}`);
    }
    default:
      throw new Error('Unknown command. Try node tools/assets.mjs --help');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(process.argv.includes('--json') ? JSON.stringify({ error: error.message }) : error.message);
    process.exitCode = 1;
  });
}
