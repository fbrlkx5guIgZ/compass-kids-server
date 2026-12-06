#!/usr/bin/env node
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const inputIndex = process.argv.indexOf('--input');
if (inputIndex < 0 || !process.argv[inputIndex + 1]) throw new Error('Usage: verify.js --input <directory>');
const input = path.resolve(process.argv[inputIndex + 1]);
const manifest = JSON.parse(fs.readFileSync(path.join(input, 'manifest.json'), 'utf8'));
if (manifest.schemaVersion !== 1 || manifest.project !== 'server' || !Array.isArray(manifest.files)) throw new Error('Invalid server backup manifest');
const expectedChecksums = manifest.files.map(file => `${file.sha256}  ${file.path}`).join('\n') + '\n';
if (fs.readFileSync(path.join(input, 'checksums.sha256'), 'utf8') !== expectedChecksums) throw new Error('Checksum index does not match manifest');
for (const file of manifest.files) {
  const target = path.resolve(input, file.path);
  if (!target.startsWith(input + path.sep)) throw new Error(`Unsafe path: ${file.path}`);
  const data = fs.readFileSync(target);
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  if (data.length !== file.bytes || hash !== file.sha256) throw new Error(`Checksum mismatch: ${file.path}`);
}
if (!manifest.files.some(file => file.path === 'payload/deployment.json')) throw new Error('Missing deployment record');
console.log(`Verified server snapshot with ${manifest.files.length} files`);
