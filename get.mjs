#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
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

// FIXME: not for Windows, against the contract.
async function downloadHugo() {
  const releaseUrl = `https://github.com/gohugoio/hugo/releases/download/v${version}`;
  const onMacOS = process.platform === 'darwin';
  // A release names an architecture as Go does.
  const arch = { x64: 'amd64' }[process.arch] ?? process.arch;
  const archiveName = onMacOS
    ? `hugo_${version}_darwin-universal.pkg`
    : `hugo_${version}_${process.platform}-${arch}.tar.gz`;
  const archive = await (await fetch(`${releaseUrl}/${archiveName}`)).bytes();
  const checksums = await (
    await fetch(`${releaseUrl}/hugo_${version}_checksums.txt`)
  ).text();
  const sha256 = crypto.createHash('sha256').update(archive).digest('hex');
  if (!checksums.split('\n').includes(`${sha256}  ${archiveName}`)) {
    console.error(
      `get.mjs: ${archiveName} does not match its SHA-256 in the release's checksums file.`,
    );
    process.exit(1);
  }
  const workFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-'));
  try {
    const archivePath = path.join(workFolder, archiveName);
    fs.writeFileSync(archivePath, archive);
    const unpackedFolder = path.join(workFolder, 'unpacked');
    if (onMacOS) {
      execFileSync('pkgutil', ['--expand-full', archivePath, unpackedFolder]);
    } else {
      fs.mkdirSync(unpackedFolder);
      execFileSync('tar', ['-xzf', archivePath, '-C', unpackedFolder]);
    }
    fs.mkdirSync(path.dirname(hugoPath), { recursive: true });
    fs.copyFileSync(
      path.join(unpackedFolder, onMacOS ? 'Payload/hugo' : 'hugo'),
      hugoPath,
    );
  } finally {
    fs.rmSync(workFolder, { recursive: true });
  }
}
