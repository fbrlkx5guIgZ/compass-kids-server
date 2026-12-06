#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const argv = process.argv.slice(2);
const value = name => { const i = argv.indexOf(`--${name}`); return i < 0 ? null : argv[i + 1]; };
const inputArg = value('input');
const outputArg = value('output');
if (!inputArg || !outputArg) throw new Error('Usage: restore-all.js --input <complete-run> --output <new-directory>');
const input = path.resolve(inputArg);
const output = path.resolve(outputArg);
if (fs.existsSync(output)) throw new Error(`Output already exists: ${output}`);
const complete = JSON.parse(fs.readFileSync(path.join(input, 'complete.json'), 'utf8'));
if (complete.schemaVersion !== 1 || complete.state !== 'complete') throw new Error('Backup run is not complete');
const projects = [
  ['server', path.resolve(__dirname, '..', '..')],
  ['dashboard', process.env.COMPASS_KIDS_DASHBOARD_ROOT],
  ['worm', process.env.COMPASS_KIDS_WORM_ROOT],
  ['miniprogram', process.env.COMPASS_KIDS_MINIPROGRAM_ROOT]
];
fs.mkdirSync(output, { mode: 0o700 });
const receipt = { schemaVersion: 1, sourceRunId: complete.runId, startedAt: new Date().toISOString(), state: 'running', projects: [] };
try {
  for (const [name, root] of projects) {
    if (!root) throw new Error(`Missing ${name.toUpperCase()} repository path`);
    const result = spawnSync(process.execPath, [path.join(root, 'ops', 'backup', 'restore.js'), '--input', path.join(input, name), '--output', path.join(output, name)], { stdio: 'inherit' });
    if (result.status !== 0) throw new Error(`${name} restore failed with status ${result.status ?? 'unknown'}`);
    receipt.projects.push({ name, state: 'restored' });
  }
  receipt.state = 'complete';
  receipt.completedAt = new Date().toISOString();
  fs.writeFileSync(path.join(output, 'complete.json'), JSON.stringify(receipt, null, 2) + '\n', { mode: 0o600 });
} catch (error) {
  receipt.state = 'failed';
  receipt.failedAt = new Date().toISOString();
  receipt.error = error.message;
  fs.writeFileSync(path.join(output, 'failed.json'), JSON.stringify(receipt, null, 2) + '\n', { mode: 0o600 });
  throw error;
}
console.log(`Restored all project snapshots into ${output}`);
