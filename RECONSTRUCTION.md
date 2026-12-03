# History reconstruction

This repository was reconstructed from the surviving Compass Kids Git repositories and local working-tree snapshots.

The original project moved through three layouts:

1. a root-level `server.js` API from 2022;
2. a `vapp/` service inside the mixed `compass-kids` repository;
3. a modular `server/` implementation with separate database and user middleware.

The public history retains meaningful functional milestones rather than every temporary commit. Each reconstructed commit contains `Reconstructed-From` and `Reconstruction-Kind` trailers identifying its source evidence. Commit hashes differ from the original repositories because paths, author emails, and sensitive content were rewritten.

Excluded from all public commits:

- runtime `config.json` files;
- TLS certificates and private keys;
- database backups;
- spreadsheets containing operational data;
- hard-coded database and JWT credentials.

The original evidence remains in the offline archive. This repository must use `config.example.json` as the public configuration template.
