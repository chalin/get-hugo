import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';

const packageRoot = path.join(import.meta.dirname, '..');

test('the package holds its scripts, their module, its manifest, its license and its readme', () => {
  const packRun = spawnSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: packageRoot,
    encoding: 'utf8',
  });
  const [{ files }] = JSON.parse(packRun.stdout);

  assert.deepEqual(
    files.map((file) => file.path).sort(),
    [
      'LICENSE',
      'README.md',
      'get.mjs',
      'lib/hugo-path.mjs',
      'package.json',
      'run-hugo.mjs',
    ],
    'packed files are the scripts, their module, the manifest, the license and the readme',
  );
});
