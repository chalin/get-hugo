import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import manifest from './package.json' with { type: 'json' };

const { version } = manifest;
const hugo = path.join(
  import.meta.dirname,
  '../../.cache',
  manifest.name,
  version,
  'hugo',
);

if (!fs.existsSync(hugo)) {
  const get = path
    .relative(process.cwd(), path.join(import.meta.dirname, 'get.mjs'))
    .replaceAll(path.sep, '/');
  console.error(
    `run-hugo.mjs: Hugo ${version} is not installed in this project. To get it, run:\n  node ${get}`,
  );
  process.exit(1);
}

// FIXME: no signal is passed on to Hugo yet, against the contract.
const run = spawnSync(hugo, process.argv.slice(2), { stdio: 'inherit' });
process.exit(run.status);
