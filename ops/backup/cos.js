#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

// Credentials are passed by the environment, never by command-line arguments.
const [command, ...args] = process.argv.slice(2);
const value = name => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args[i + 1]; };
function execute(binary, parameters, options = {}) {
  const result = spawnSync(binary, parameters, { stdio: 'inherit', ...options });
  if (result.error || result.status !== 0) throw new Error(`${path.basename(binary)} failed (${result.status ?? 'not started'})`);
}
function verifyRun(directory) {
  const complete = JSON.parse(fs.readFileSync(path.join(directory, 'complete.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'manifest.json'), 'utf8'));
  if (fs.existsSync(path.join(directory, 'failed.json')) || complete.schemaVersion !== 1 || complete.state !== 'complete' || manifest.state !== 'complete' || !complete.runId || complete.runId !== manifest.runId) throw new Error('Not a completed backup run');
  const projects = [
    ['server', path.resolve(__dirname, '..', '..')],
    ['dashboard', process.env.COMPASS_KIDS_DASHBOARD_ROOT],
    ['worm', process.env.COMPASS_KIDS_WORM_ROOT],
    ['miniprogram', process.env.COMPASS_KIDS_MINIPROGRAM_ROOT]
  ];
  if (!Array.isArray(complete.projects) || complete.projects.length !== projects.length) throw new Error('Incomplete project list');
  for (const [name, root] of projects) {
    if (!root || !complete.projects.some(project => project.name === name && project.state === 'verified')) throw new Error(`Missing verified project: ${name}`);
    execute(process.execPath, [path.join(root, 'ops', 'backup', 'verify.js'), '--input', path.join(directory, name)]);
  }
  return complete;
}
function requireStorage() {
  for (const field of ['RESTIC_REPOSITORY', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_DEFAULT_REGION', 'RESTIC_PASSWORD_FILE']) {
    if (!process.env[field] || /FILL_|REGION|BUCKET|APPID/.test(process.env[field])) throw new Error(`Fill configuration field: ${field}`);
  }
  const password = fs.readFileSync(process.env.RESTIC_PASSWORD_FILE, 'utf8').trim();
  if (password.length < 24 || password.includes('REPLACE_WITH_')) throw new Error('Set a unique restic password of at least 24 characters');
}

if (!['init', 'snapshots', 'check', 'run', 'upload', 'download'].includes(command)) throw new Error('Usage: cos.js init|snapshots|check|run --output <local-root>|upload --input <complete-run>|download --snapshot <id> --output <new-directory>');
requireStorage();
process.umask(0o077);
if (command === 'init' || command === 'snapshots') {
  execute('restic', [command]);
} else if (command === 'check') {
  execute('restic', ['check', '--read-data']);
} else if (command === 'upload' || command === 'run') {
  let input;
  if (command === 'run') {
    if (!value('output')) throw new Error('Missing --output');
    const localRoot = path.resolve(value('output'));
    const databaseDirectory = process.env.COMPASS_KIDS_DATABASE_BACKUP_DIR;
    if (databaseDirectory) {
      const candidates = fs.readdirSync(databaseDirectory, { withFileTypes: true })
        .filter(entry => entry.isFile() && /^compass-kids-.*\.sql\.zst$/.test(entry.name))
        .map(entry => { const file = path.join(databaseDirectory, entry.name); return { file, modified: fs.statSync(file).mtimeMs }; })
        .sort((a, b) => b.modified - a.modified);
      if (!candidates.length || Date.now() - candidates[0].modified > 26 * 60 * 60 * 1000) throw new Error('No database archive newer than 26 hours');
      execute('zstd', ['-t', '-q', candidates[0].file]);
      process.env.COMPASS_KIDS_DATABASE_ARCHIVE = candidates[0].file;
    }
    execute(process.execPath, [path.join(__dirname, 'backup-all.js'), '--output', localRoot]);
    const latest = JSON.parse(fs.readFileSync(path.join(localRoot, 'status', 'latest.json'), 'utf8'));
    if (latest.state !== 'complete') throw new Error('Latest export is incomplete');
    input = path.resolve(latest.snapshot);
    if (!input.startsWith(localRoot + path.sep)) throw new Error('Snapshot is outside output root');
  } else {
    if (!value('input')) throw new Error('Missing --input');
    input = path.resolve(value('input'));
  }
  const run = verifyRun(input);
  execute('restic', ['backup', '--tag', 'compass-kids', '--tag', `run:${run.runId}`, '.'], { cwd: input });
  // A nonzero restic exit (including partial backup exit 3) never reaches this receipt.
  fs.writeFileSync(path.join(input, 'uploaded.json'), JSON.stringify({ schemaVersion: 1, runId: run.runId, uploadedAt: new Date().toISOString() }, null, 2) + '\n', { mode: 0o600 });
} else {
  const snapshot = value('snapshot');
  const outputArg = value('output');
  if (!snapshot || !/^[a-f0-9]{8,64}$/.test(snapshot) || !outputArg) throw new Error('Provide an explicit hexadecimal snapshot ID and --output');
  const output = path.resolve(outputArg);
  if (fs.existsSync(output)) throw new Error('Download output must not exist');
  fs.mkdirSync(output, { recursive: true, mode: 0o700 });
  execute('restic', ['restore', snapshot, '--target', output, '--verify']);
  // Restic may preserve the source directory hierarchy. Locate only run roots.
  const runs = [];
  function findRuns(directory) {
    if (fs.existsSync(path.join(directory, 'complete.json')) && fs.existsSync(path.join(directory, 'manifest.json'))) { runs.push(directory); return; }
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) if (entry.isDirectory()) findRuns(path.join(directory, entry.name));
  }
  findRuns(output);
  if (runs.length !== 1) throw new Error('Expected exactly one complete backup run');
  verifyRun(runs[0]);
  fs.writeFileSync(path.join(output, 'download-verified.json'), JSON.stringify({ schemaVersion: 1, snapshot, verifiedAt: new Date().toISOString(), runDirectory: path.relative(output, runs[0]) || '.' }, null, 2) + '\n', { mode: 0o600 });
  console.log(`Verified downloaded run: ${runs[0]}`);
}
