#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const outputIndex = process.argv.indexOf('--output');
if (outputIndex < 0 || !process.argv[outputIndex + 1]) throw new Error('Usage: backup-all.js --output <directory>');
const outputRoot = path.resolve(process.argv[outputIndex + 1]);
fs.mkdirSync(outputRoot, { recursive: true, mode: 0o700 });
const runId = new Date().toISOString().replaceAll(':', '-');
const output = path.join(outputRoot, runId);
const statusDirectory = path.join(outputRoot, 'status');
fs.mkdirSync(output, { mode: 0o700 });
fs.mkdirSync(statusDirectory, { recursive: true, mode: 0o700 });
const writeJson = (target, value) => fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
const projects = [
  ['server', path.resolve(__dirname, '..', '..')],
  ['dashboard', process.env.COMPASS_KIDS_DASHBOARD_ROOT],
  ['worm', process.env.COMPASS_KIDS_WORM_ROOT],
  ['miniprogram', process.env.COMPASS_KIDS_MINIPROGRAM_ROOT]
];

const privateArgs = {
  server: [['--env-file', process.env.COMPASS_KIDS_SERVER_ENV], ['--database-archive', process.env.COMPASS_KIDS_DATABASE_ARCHIVE]],
  dashboard: [['--custom-dir', process.env.COMPASS_KIDS_DASHBOARD_CUSTOM], ['--env-file', process.env.COMPASS_KIDS_DASHBOARD_ENV], ['--config', process.env.COMPASS_KIDS_DASHBOARD_CONFIG]],
  worm: [['--config', process.env.COMPASS_KIDS_WORM_CONFIG], ['--run-records', process.env.COMPASS_KIDS_WORM_RUN_RECORDS]],
  miniprogram: [['--platform', process.env.COMPASS_KIDS_MINIPROGRAM_PLATFORM]]
};

const run = { schemaVersion: 1, runId, startedAt: new Date().toISOString(), state: 'running', projects: [] };
writeJson(path.join(output, 'manifest.json'), run);

try {
  for (const [name, root] of projects) {
    if (!root) throw new Error(`Missing ${name.toUpperCase()} repository path`);
    const projectOutput = path.join(output, name);
    const extraArgs = privateArgs[name].filter(([, value]) => value).flat();
    const exportResult = spawnSync(process.execPath, [path.join(root, 'ops', 'backup', 'export.js'), '--output', projectOutput, ...extraArgs], { stdio: 'inherit' });
    if (exportResult.status !== 0) throw new Error(`${name} export failed with status ${exportResult.status ?? 'unknown'}`);
    const verifyResult = spawnSync(process.execPath, [path.join(root, 'ops', 'backup', 'verify.js'), '--input', projectOutput], { stdio: 'inherit' });
    if (verifyResult.status !== 0) throw new Error(`${name} verification failed with status ${verifyResult.status ?? 'unknown'}`);
    run.projects.push({ name, state: 'verified' });
  }
  run.state = 'complete';
  run.completedAt = new Date().toISOString();
  writeJson(path.join(output, 'manifest.json'), run);
  writeJson(path.join(output, 'complete.json'), run);
  writeJson(path.join(statusDirectory, 'latest.json'), { runId, state: run.state, completedAt: run.completedAt, snapshot: output });
} catch (error) {
  run.state = 'failed';
  run.failedAt = new Date().toISOString();
  run.error = error.message;
  writeJson(path.join(output, 'manifest.json'), run);
  writeJson(path.join(output, 'failed.json'), run);
  writeJson(path.join(statusDirectory, 'latest.json'), { runId, state: run.state, failedAt: run.failedAt, snapshot: output, error: run.error });
  throw error;
}
console.log(`Verified all project snapshots in ${output}`);
