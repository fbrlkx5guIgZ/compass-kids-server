# Backup and recovery

## What must be backed up

- MySQL business databases. The existing daily `mysqldump | zstd` timer remains the primary local backup.
- Runtime environment files under `/etc/compass-kids/`. Back up field names and values in the password manager after every change; do not copy them into Git.
- Nginx Proxy Manager runtime database/configuration and the active DNS/TLS account references.
- A deployment record containing the Git commit, installed unit hashes, image digest, migration state, and rollback target.

The repository itself, dependency lockfile, systemd units, HAProxy configuration, MySQL declarations, and example configuration are rebuilt from Git and do not require a second file copy.

## Schedule

- Database: daily, keeping the existing 14 local copies; preserve named pre-migration snapshots separately.
- Runtime configuration: immediately after an approved change.
- Proxy/runtime state: after proxy-host, certificate, or access-policy changes.
- Deployment manifest: after every production deployment.

## Required verification

1. Run `zstd -t` on every new database archive.
2. Regularly restore into an isolated MySQL instance.
3. Compare schema and selected non-sensitive aggregate counts.
4. Start the server with restored configuration and verify `/healthz` and a rollback transaction.
5. Record RPO, RTO, archive hash, restore date, and operator without recording secrets.

The COS integration is implemented but awaits private configuration and a real remote restore drill. A local replica improves availability but is not a substitute for an independent backup. See `ops/backup/COS_SETUP.md` for templates and commands.

## Automation interface

Legacy Dashboard deployments may keep their private settings in JSON rather than `.env`. Set `COMPASS_KIDS_DASHBOARD_CONFIG` in the private sources file to include that file through the Dashboard adapter; no credential values belong in the public template. Keep the filled `restic-password` file separate from `restic-password.example`, which remains an intentionally unusable public placeholder.

`node ops/backup/export.js --output <new-directory>` creates a local snapshot. Optional `--env-file` and `--database-archive` inputs add private runtime state; the command never discovers secrets implicitly. `node ops/backup/verify.js --input <snapshot>` checks its manifest, sizes and SHA-256 values.

`ops/backup/backup-all.js` coordinates the same interface across all four repositories. Its repository and private-input paths come from `ops/backup/backup.env.example`. The local systemd service/timer creates a new timestamped directory per run. The separate `cos.js` and COS service add restic encryption, upload, repository checking and verified downloads; see `ops/backup/COS_SETUP.md`. Neither layer prunes history or restores production.

Each run writes a run-level manifest. Only a directory containing `complete.json` is eligible for later upload; interrupted or rejected runs either contain `failed.json` or lack both terminal markers. `status/latest.json` exposes the last result without including snapshot payload values.

For an isolated file-level recovery, run `node ops/backup/restore.js --input <server-snapshot> --output <new-directory>`. The cross-project `restore-all.js` accepts only a completed run and restores all four payloads into a new directory. Neither command imports MySQL, installs environment files, changes platform settings or accepts a production target.
