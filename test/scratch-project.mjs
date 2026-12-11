// Test support, not a test: makes scratch projects that hold this package as
// npm installs it, so that a test runs its scripts by their installed paths
// and its commands by their names.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const packageRoot = path.join(import.meta.dirname, '..');
const manifest = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'),
);

export const { name: packageName, version } = manifest;

// Makes a new project at every call. Returns its path; the caller removes it.
// With `installedVersion`, the package that it holds is of that version.
export function makeScratchProject({ installedVersion } = {}) {
  // The project's real path, since Node resolves a script's own.
  const project = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-')),
  );
  const installedPackage = path.join(project, 'node_modules', packageName);
  fs.mkdirSync(installedPackage, { recursive: true });
  for (const file of ['package.json', ...manifest.files]) {
    fs.cpSync(path.join(packageRoot, file), path.join(installedPackage, file));
  }
  if (installedVersion) {
    fs.writeFileSync(
      path.join(installedPackage, 'package.json'),
      JSON.stringify({ ...manifest, version: installedVersion }),
    );
  }
  // The commands, linked as npm links a package's `bin` entries.
  // FIXME: links, so not for Windows, where npm writes a script per command.
  const binFolder = path.join(project, 'node_modules/.bin');
  fs.mkdirSync(binFolder);
  for (const [command, script] of Object.entries(manifest.bin ?? {})) {
    fs.chmodSync(path.join(installedPackage, script), 0o755);
    fs.symlinkSync(
      path.join('..', packageName, script),
      path.join(binFolder, command),
    );
  }
  return project;
}

// Runs a command of the package in a project, the way an npm script does:
// with the project's `node_modules/.bin` first on `PATH`.
export const runCommand = (project, command, args = []) =>
  spawnSync(command, args, {
    cwd: project,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: [path.join(project, 'node_modules/.bin'), process.env.PATH].join(
        path.delimiter,
      ),
    },
  });
