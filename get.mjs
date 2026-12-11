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

async function downloadHugo() {
  const releaseUrl = `https://github.com/gohugoio/hugo/releases/download/v${version}`;
  const onMacOS = process.platform === 'darwin';
  const onWindows = process.platform === 'win32';
  // A release names a system and an architecture as Go does.
  const system = onWindows ? 'windows' : process.platform;
  const arch = { x64: 'amd64' }[process.arch] ?? process.arch;
  const archiveName = onMacOS
    ? `hugo_${version}_darwin-universal.pkg`
    : `hugo_${version}_${system}-${arch}.${onWindows ? 'zip' : 'tar.gz'}`;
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
    // For a tool called by name: a `PATH` without the commands of the
    // project's dependencies, which npm puts first.
    const withSystemPath = {
      env: {
        ...process.env,
        PATH: process.env.PATH.split(path.delimiter)
          .filter((folder) => !folder.endsWith('node_modules/.bin'))
          .join(path.delimiter),
      },
    };
    if (onMacOS) {
      execFileSync(
        'pkgutil',
        ['--expand-full', archivePath, unpackedFolder],
        withSystemPath,
      );
    } else {
      fs.mkdirSync(unpackedFolder);
      const unpack = ['-xf', archivePath, '-C', unpackedFolder];
      if (onWindows) {
        // The system's own `tar`, by its path: it reads a `.zip`, which
        // another `tar` on `PATH`, such as Git's, does not.
        const systemTar = path.join(process.env.SystemRoot, 'System32/tar.exe');
        execFileSync(systemTar, unpack);
      } else {
        execFileSync('tar', unpack, withSystemPath);
      }
    }
    fs.mkdirSync(path.dirname(hugoPath), { recursive: true });
    fs.copyFileSync(
      path.join(
        unpackedFolder,
        onMacOS ? 'Payload/hugo' : path.basename(hugoPath),
      ),
      hugoPath,
    );
  } finally {
    fs.rmSync(workFolder, { recursive: true });
  }
}
