#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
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

const hugo = spawn(hugoPath, process.argv.slice(2), { stdio: 'inherit' });

// On Windows there is no signal to pass on: a console event reaches Hugo by
// itself.
if (process.platform !== 'win32') {
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => hugo.kill(signal));
  }
}

// A Hugo that a signal ended has no status: 128 plus the signal's number, as
// a shell reports it.
hugo.on('exit', (status, signal) =>
  process.exit(status ?? 128 + os.constants.signals[signal]),
);
