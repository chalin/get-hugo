#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { hugoPath, hugoVersion } from './lib/hugo-path.mjs';

if (process.argv.length > 2) {
  console.error(`get.mjs takes no argument: it gets Hugo ${hugoVersion}.`);
  process.exit(1);
}

if (!fs.existsSync(hugoPath)) await downloadHugo();

console.log(hugoPath);

async function downloadHugo() {
  const releaseUrl = `https://github.com/gohugoio/hugo/releases/download/v${hugoVersion}`;
  const onMacOS = process.platform === 'darwin';
  const onWindows = process.platform === 'win32';
  // A release names a system and an architecture as Go does.
  const system = onWindows ? 'windows' : process.platform;
  const arch = { x64: 'amd64' }[process.arch] ?? process.arch;
  // FIXME: on macOS, the universal archive without a look for one of the
  // machine's architecture, against the contract.
  const archiveName = onMacOS
    ? `hugo_${hugoVersion}_darwin-universal.pkg`
    : `hugo_${hugoVersion}_${system}-${arch}.${onWindows ? 'zip' : 'tar.gz'}`;
  const archive = await request(`${releaseUrl}/${archiveName}`, (response) =>
    response.bytes(),
  );
  const checksums = await request(
    `${releaseUrl}/hugo_${hugoVersion}_checksums.txt`,
    (response) => response.text(),
  );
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

// Gets a file of the release. A request that fails for a cause that may pass
// is made again, after each of the waits.
async function request(url, readBody) {
  const waitsInSeconds = [1, 5, 10];
  for (let failedTries = 0; ; failedTries++) {
    let cause;
    let mayPass = true;
    try {
      const response = await fetch(url);
      if (response.ok) return await readBody(response);
      cause = `status ${response.status}`;
      mayPass = response.status >= 500 || [408, 429].includes(response.status);
    } catch (error) {
      cause = error.cause?.message ?? error.message;
    }
    const wait = waitsInSeconds[failedTries];
    if (!mayPass || wait === undefined) {
      console.error(`get.mjs: ${url}: ${cause}.`);
      process.exit(1);
    }
    console.error(`get.mjs: ${url}: ${cause}. Trying again in ${wait} s.`);
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
  }
}
