import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import manifest from './package.json' with { type: 'json' };

const { version } = manifest;

if (process.argv.length > 2) {
  console.error(`get.mjs takes no argument: it fetches Hugo ${version}.`);
  process.exit(1);
}

const hugo = path.join(
  import.meta.dirname,
  '../../.cache',
  manifest.name,
  version,
  'hugo',
);

if (!fs.existsSync(hugo)) await fetchHugo();

console.log(hugo);

// FIXME: for macOS only, and the archive is not checked against its SHA-256.
// Against the contract on both counts.
async function fetchHugo() {
  const archiveName = `hugo_${version}_darwin-universal.pkg`;
  const response = await fetch(
    `https://github.com/gohugoio/hugo/releases/download/v${version}/${archiveName}`,
  );
  const workFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-'));
  const archive = path.join(workFolder, archiveName);
  fs.writeFileSync(archive, await response.bytes());
  const unpacked = path.join(workFolder, 'unpacked');
  execFileSync('pkgutil', ['--expand-full', archive, unpacked]);
  fs.mkdirSync(path.dirname(hugo), { recursive: true });
  fs.copyFileSync(path.join(unpacked, 'Payload/hugo'), hugo);
  fs.rmSync(workFolder, { recursive: true });
}
