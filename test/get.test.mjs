import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';

const packageRoot = path.join(import.meta.dirname, '..');
const { name: packageName, version } = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'),
);

let project;
let get;

const runGet = ({ args = [], env = process.env } = {}) =>
  spawnSync(
    process.execPath,
    [path.join('node_modules', packageName, 'get.mjs'), ...args],
    { cwd: project, encoding: 'utf8', env },
  );

// Runs get.mjs in a project with the package installed, as npm lays it out.
// Once for all the tests, since a run downloads Hugo.
before(() => {
  // The project's real path, since Node resolves a script's own.
  project = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'get-hugo-')),
  );
  const installed = path.join(project, 'node_modules', packageName);
  fs.mkdirSync(installed, { recursive: true });
  for (const file of ['package.json', 'get.mjs']) {
    fs.copyFileSync(path.join(packageRoot, file), path.join(installed, file));
  }

  get = runGet();
});

after(() => fs.rmSync(project, { recursive: true }));

test('get.mjs prints the path that it keeps Hugo at', () => {
  assert.equal(
    get.stdout.trim(),
    path.join(project, 'node_modules/.cache', packageName, version, 'hugo'),
    'path is in the cache of the node_modules that holds the package',
  );
});

test('get.mjs keeps a Hugo of its version at that path', () => {
  const hugo = spawnSync(get.stdout.trim(), ['version'], { encoding: 'utf8' });
  assert.match(
    hugo.stdout ?? '',
    new RegExp(`v${version.replaceAll('.', '\\.')}(?!\\d)`),
    `Hugo at the printed path is v${version}`,
  );
});

test('get.mjs makes no request with that Hugo already there', () => {
  // A proxy that refuses every connection: any request fails.
  const noNetwork = {
    ...process.env,
    NODE_USE_ENV_PROXY: '1',
    HTTPS_PROXY: 'http://127.0.0.1:1',
  };
  const request = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "await fetch('https://github.com')"],
    { env: noNetwork },
  );
  assert.notEqual(request.status, 0, 'request fails behind the proxy');

  const again = runGet({ env: noNetwork });
  assert.equal(again.status, 0, 'second run succeeds behind the proxy');
  assert.equal(again.stdout, get.stdout, 'second run prints the same path');
});

test('get.mjs takes an argument as an error', () => {
  // Hugo is already there, so only the argument can make this run fail.
  const withArgument = runGet({ args: ['0.166.0'] });
  assert.notEqual(withArgument.status, 0, 'run with an argument fails');
});
