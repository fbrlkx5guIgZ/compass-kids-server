'use strict';

// Exercise orchestration without credentials, network access or a restic install.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'ck-cos-test-'));
const script = path.resolve(__dirname, '../ops/backup/cos.js');
const source = fs.readFileSync(script, 'utf8');
const passwordFile = path.join(directory, 'password');
fs.writeFileSync(passwordFile, 'test-only-random-password-0123456789');
function makeRun(name, state = 'complete') {
  const root = path.join(directory, name);
  fs.mkdirSync(root);
  const record = { schemaVersion: 1, state, runId: name, projects: ['server', 'dashboard', 'worm', 'miniprogram'].map(name => ({ name, state: 'verified' })) };
  for (const file of ['manifest.json', 'complete.json']) fs.writeFileSync(path.join(root, file), JSON.stringify(record));
  return root;
}
function run(argv, failRestic = false, extraEnv = {}) {
  const calls = [];
  vm.runInNewContext(source, {
    __dirname: path.dirname(script), console: { log() {} },
    process: { argv: ['node', script, ...argv], execPath: process.execPath, umask() {}, env: {
      RESTIC_REPOSITORY: 's3:https://cos.test.invalid/test/ck', AWS_ACCESS_KEY_ID: 'test', AWS_SECRET_ACCESS_KEY: 'test', AWS_DEFAULT_REGION: 'test', RESTIC_PASSWORD_FILE: passwordFile,
      COMPASS_KIDS_DASHBOARD_ROOT: '/test/dashboard', COMPASS_KIDS_WORM_ROOT: '/test/worm', COMPASS_KIDS_MINIPROGRAM_ROOT: '/test/miniprogram', ...extraEnv
    } },
    require(name) {
      if (name !== 'child_process') return require(name);
      return { spawnSync(binary, args, options) {
        calls.push({ binary, args, options });
        if (binary === process.execPath && args[0].endsWith('backup-all.js')) {
          const root = args[args.indexOf('--output') + 1];
          const snapshot = path.join(root, 'run');
          fs.mkdirSync(snapshot, { recursive: true });
          makeDownloadedRun(snapshot);
          fs.mkdirSync(path.join(root, 'status'));
          fs.writeFileSync(path.join(root, 'status/latest.json'), JSON.stringify({ state: 'complete', snapshot }));
        }
        if (binary === 'restic' && args[0] === 'restore') makeDownloadedRun(args[args.indexOf('--target') + 1]);
        return { status: binary === 'restic' && failRestic ? 3 : 0 };
      } };
    }
  }, { filename: script });
  return calls;
}
function makeDownloadedRun(target) {
  const record = { schemaVersion: 1, state: 'complete', runId: 'download', projects: ['server', 'dashboard', 'worm', 'miniprogram'].map(name => ({ name, state: 'verified' })) };
  for (const file of ['manifest.json', 'complete.json']) fs.writeFileSync(path.join(target, file), JSON.stringify(record));
}
const input = makeRun('valid');
const upload = run(['upload', '--input', input]);
assert.equal(upload.filter(call => call.binary === process.execPath).length, 4);
assert.ok(upload.some(call => call.binary === 'restic' && call.args[0] === 'backup' && call.options.cwd === input));
assert.ok(fs.existsSync(path.join(input, 'uploaded.json')));
const incomplete = makeRun('incomplete', 'failed');
assert.throws(() => run(['upload', '--input', incomplete]), /Not a completed/);
const partial = makeRun('partial');
assert.throws(() => run(['upload', '--input', partial], true), /failed/);
assert.equal(fs.existsSync(path.join(partial, 'uploaded.json')), false);
const output = path.join(directory, 'download');
run(['download', '--snapshot', 'abcdef123456', '--output', output]);
assert.ok(fs.existsSync(path.join(output, 'download-verified.json')));
assert.throws(() => run(['download', '--snapshot', 'latest', '--output', path.join(directory, 'other')]), /explicit hexadecimal/);
assert.throws(() => run(['download', '--snapshot', 'abcdef123456', '--output', output]), /must not exist/);
const databaseDirectory = path.join(directory, 'database');
fs.mkdirSync(databaseDirectory);
const databaseFile = path.join(databaseDirectory, 'compass-kids-test.sql.zst');
fs.writeFileSync(databaseFile, 'mock-compressed-data');
const scheduled = run(['run', '--output', path.join(directory, 'scheduled')], false, { COMPASS_KIDS_DATABASE_BACKUP_DIR: databaseDirectory });
assert.ok(scheduled.some(call => call.binary === 'zstd' && call.args.includes(databaseFile)));
assert.ok(scheduled.some(call => call.binary === 'restic' && call.args[0] === 'backup'));
const oldDate = new Date(Date.now() - 48 * 60 * 60 * 1000);
fs.utimesSync(databaseFile, oldDate, oldDate);
assert.throws(() => run(['run', '--output', path.join(directory, 'stale')], false, { COMPASS_KIDS_DATABASE_BACKUP_DIR: databaseDirectory }), /26 hours/);
console.log('COS orchestration tests passed (mock restic; no remote calls)');
