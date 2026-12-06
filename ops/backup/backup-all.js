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
const projects = [
  ['server', path.resolve(__dirname, '..', '..')],
  ['dashboard', process.env.COMPASS_KIDS_DASHBOARD_ROOT],
  ['worm', process.env.COMPASS_KIDS_WORM_ROOT],
  ['miniprogram', process.env.COMPASS_KIDS_MINIPROGRAM_ROOT]
];

const privateArgs = {
  server: [['--env-file', process.env.COMPASS_KIDS_SERVER_ENV], ['--database-archive', process.env.COMPASS_KIDS_DATABASE_ARCHIVE]],
  dashboard: [['--custom-dir', process.env.COMPASS_KIDS_DASHBOARD_CUSTOM], ['--env-file', process.env.COMPASS_KIDS_DASHBOARD_ENV]],
  worm: [['--config', process.env.COMPASS_KIDS_WORM_CONFIG], ['--run-records', process.env.COMPASS_KIDS_WORM_RUN_RECORDS]],
  miniprogram: [['--platform', process.env.COMPASS_KIDS_MINIPROGRAM_PLATFORM]]
};

for (const [name, root] of projects) {
  if (!root) throw new Error(`Missing ${name.toUpperCase()} repository path`);
  const projectOutput = path.join(output, name);
  const extraArgs = privateArgs[name].filter(([, value]) => value).flat();
  const exportResult = spawnSync(process.execPath, [path.join(root, 'ops', 'backup', 'export.js'), '--output', projectOutput, ...extraArgs], { stdio: 'inherit' });
  if (exportResult.status !== 0) process.exit(exportResult.status || 1);
  const verifyResult = spawnSync(process.execPath, [path.join(root, 'ops', 'backup', 'verify.js'), '--input', projectOutput], { stdio: 'inherit' });
  if (verifyResult.status !== 0) process.exit(verifyResult.status || 1);
}
console.log(`Verified all project snapshots in ${output}`);
