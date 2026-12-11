import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const packageRoot = path.join(import.meta.dirname, '..');
const { name: packageName, version } = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'),
);

// Runs get.mjs in a project with the package installed, as npm lays it out.
function getAsInstalled(t) {
  // The project's real path, since Node resolves a script's own.
  const project = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-')),
  );
  t.after(() => fs.rmSync(project, { recursive: true }));
  const installed = path.join(project, 'node_modules', packageName);
  fs.mkdirSync(installed, { recursive: true });
  for (const file of ['package.json', 'get.mjs']) {
    fs.copyFileSync(path.join(packageRoot, file), path.join(installed, file));
  }

  const get = spawnSync(
    process.execPath,
    [path.join('node_modules', packageName, 'get.mjs')],
    { cwd: project, encoding: 'utf8' },
  );
  return { project, get };
}

test('get.mjs prints the path that it keeps Hugo at', (t) => {
  const { project, get } = getAsInstalled(t);

  assert.equal(
    get.stdout.trim(),
    path.join(project, 'node_modules/.cache', packageName, version, 'hugo'),
    'path is in the cache of the node_modules that holds the package',
  );
});

test('get.mjs keeps a Hugo of its version at that path', (t) => {
  const { get } = getAsInstalled(t);

  const hugo = spawnSync(get.stdout.trim(), ['version'], { encoding: 'utf8' });
  assert.match(
    hugo.stdout ?? '',
    new RegExp(`v${version.replaceAll('.', '\\.')}(?!\\d)`),
    `Hugo at the printed path is v${version}`,
  );
});
