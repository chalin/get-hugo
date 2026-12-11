#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { hugoPath } from './lib/hugo-path.mjs';
import manifest from './package.json' with { type: 'json' };

const { version } = manifest;

if (process.argv.length > 2) {
  console.error(`get.mjs takes no argument: it gets Hugo ${version}.`);
  process.exit(1);
}

if (!fs.existsSync(hugoPath)) await downloadHugo();

console.log(hugoPath);

// FIXME: for macOS only, and the archive is not checked against its SHA-256.
// Against the contract on both counts.
async function downloadHugo() {
  const archiveName = `hugo_${version}_darwin-universal.pkg`;
  const response = await fetch(
    `https://github.com/gohugoio/hugo/releases/download/v${version}/${archiveName}`,
  );
  const workFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-'));
  const archivePath = path.join(workFolder, archiveName);
  fs.writeFileSync(archivePath, await response.bytes());
  const unpackedFolder = path.join(workFolder, 'unpacked');
  execFileSync('pkgutil', ['--expand-full', archivePath, unpackedFolder]);
  fs.mkdirSync(path.dirname(hugoPath), { recursive: true });
  fs.copyFileSync(path.join(unpackedFolder, 'Payload/hugo'), hugoPath);
  fs.rmSync(workFolder, { recursive: true });
}
