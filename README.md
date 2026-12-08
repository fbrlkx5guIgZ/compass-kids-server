# Compass Kids Server

历史来源、功能演进、整合基线与来源对应见 [HISTORY.md](HISTORY.md)；机器可读关系见 [history/lineage.json](history/lineage.json)。

## Requirements

- Node.js 18 or newer
- MySQL for database-backed API routes

## Install and verify

```sh
npm ci
npm run check
npm run smoke
```

The smoke test starts the server with the public example configuration and checks the root route. It does not connect to MySQL.

## Run

Copy `config.example.json` to the ignored `config.json`, replace all placeholders, then run `npm start`. Environment variables `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `HOST`, `PORT`, and `ALLOWED_ORIGINS` override local configuration where supported.

The repository is self-contained. MySQL is an external runtime dependency; no files from the reconstruction workspace or another Compass Kids repository are required.
