#!/usr/bin/env node
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => {
  if (value.startsWith('--')) pairs.push([value.slice(2), all[index + 1]]);
  return pairs;
}, []));

if (!args.output) throw new Error('Usage: export.js --output <directory> [--env-file <file>] [--database-archive <file>]');
const output = path.resolve(args.output);
const payload = path.join(output, 'payload');
if (fs.existsSync(output)) throw new Error(`Output already exists: ${output}`);
fs.mkdirSync(payload, { recursive: true, mode: 0o700 });

const files = [];
function include(source, name) {
  if (!source) return;
  const resolved = path.resolve(source);
  if (!fs.statSync(resolved).isFile()) throw new Error(`Not a file: ${resolved}`);
  const target = path.join(payload, name);
  fs.copyFileSync(resolved, target);
  const data = fs.readFileSync(target);
  files.push({ path: `payload/${name}`, bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') });
}

include(args['env-file'], 'server.env');
include(args['database-archive'], path.basename(args['database-archive'] || 'database.sql.zst'));
const deployment = Buffer.from(JSON.stringify({ gitCommit: process.env.GIT_COMMIT || 'unknown', service: 'compass-kids-server' }, null, 2) + '\n');
fs.writeFileSync(path.join(payload, 'deployment.json'), deployment, { mode: 0o600 });
files.push({ path: 'payload/deployment.json', bytes: deployment.length, sha256: crypto.createHash('sha256').update(deployment).digest('hex') });

const manifest = { schemaVersion: 1, project: 'server', createdAt: new Date().toISOString(), files };
fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { mode: 0o600 });
fs.writeFileSync(path.join(output, 'checksums.sha256'), files.map(file => `${file.sha256}  ${file.path}`).join('\n') + '\n', { mode: 0o600 });
console.log(output);
