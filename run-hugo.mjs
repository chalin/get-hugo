#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { hugoPath } from './lib/hugo-path.mjs';
import manifest from './package.json' with { type: 'json' };

if (!fs.existsSync(hugoPath)) {
  const getScriptPath = path
    .relative(process.cwd(), path.join(import.meta.dirname, 'get.mjs'))
    .replaceAll(path.sep, '/');
  console.error(
    `run-hugo.mjs: this project has no Hugo ${manifest.version}. To get it, run:\n  node ${getScriptPath}`,
  );
  process.exit(1);
}

// FIXME: no signal is passed on to Hugo yet, against the contract.
const hugoRun = spawnSync(hugoPath, process.argv.slice(2), {
  stdio: 'inherit',
});
process.exit(hugoRun.status);
