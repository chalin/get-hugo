import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import manifest from './package.json' with { type: 'json' };

const { version } = manifest;

// The path of the project's Hugo. run-hugo.mjs reads it from here.
export const hugoPath = path.join(
  import.meta.dirname,
  '../../.cache',
  manifest.name,
  version,
  'hugo',
);

if (import.meta.main) {
  if (process.argv.length > 2) {
    console.error(`get.mjs takes no argument: it gets Hugo ${version}.`);
    process.exit(1);
  }

  if (!fs.existsSync(hugoPath)) await downloadHugo();

  console.log(hugoPath);
}

// FIXME: for macOS only, and the archive is not checked against its SHA-256.
// Against the contract on both counts.
async function downloadHugo() {
  const archiveName = `hugo_${version}_darwin-universal.pkg`;
  const response = await fetch(
    `https://github.com/gohugoio/hugo/releases/download/v${version}/${archiveName}`,
  );
  const workFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-'));
  const archive = path.join(workFolder, archiveName);
  fs.writeFileSync(archive, await response.bytes());
  const unpacked = path.join(workFolder, 'unpacked');
  execFileSync('pkgutil', ['--expand-full', archive, unpacked]);
  fs.mkdirSync(path.dirname(hugoPath), { recursive: true });
  fs.copyFileSync(path.join(unpacked, 'Payload/hugo'), hugoPath);
  fs.rmSync(workFolder, { recursive: true });
}
