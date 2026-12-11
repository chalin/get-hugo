// Test support, not a test: makes scratch projects that hold this package as
// npm installs it, so that a test runs its scripts by their installed paths.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const packageRoot = path.join(import.meta.dirname, '..');
const manifest = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'),
);

export const { name: packageName, version } = manifest;

// Makes a new project at every call. Returns its path; the caller removes it.
export function makeScratchProject() {
  // The project's real path, since Node resolves a script's own.
  const project = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-')),
  );
  const installedPackage = path.join(project, 'node_modules', packageName);
  fs.mkdirSync(installedPackage, { recursive: true });
  for (const file of ['package.json', ...manifest.files]) {
    fs.cpSync(path.join(packageRoot, file), path.join(installedPackage, file));
  }
  return project;
}
