import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test, { after, before } from 'node:test';

import {
  makeScratchProject,
  packageName,
  runCommand,
  version,
} from './scratch-project.mjs';

let project;
let firstRun;

const runGet = ({ args = [], env = process.env } = {}) =>
  spawnSync(
    process.execPath,
    [path.join('node_modules', packageName, 'get.mjs'), ...args],
    { cwd: project, encoding: 'utf8', env },
  );

// Runs get.mjs once for all the tests, since a run downloads Hugo.
before(() => {
  project = makeScratchProject();
  firstRun = runGet();
});

after(() => fs.rmSync(project, { recursive: true }));

test("get.mjs prints the path of the project's Hugo", () => {
  assert.equal(
    firstRun.stdout.trim(),
    path.join(project, 'node_modules/.cache', packageName, version, 'hugo'),
    'path is in the node_modules that holds the package',
  );
});

test('get.mjs gets the Hugo of its version', () => {
  const hugoVersionRun = spawnSync(firstRun.stdout.trim(), ['version'], {
    encoding: 'utf8',
  });
  assert.match(
    hugoVersionRun.stdout ?? '',
    new RegExp(`v${version.replaceAll('.', '\\.')}(?!\\d)`),
    `Hugo at the printed path is v${version}`,
  );
});

test('get.mjs makes no request when the project already has Hugo', () => {
  // A proxy that refuses every connection: any request fails.
  const behindDeadProxy = {
    ...process.env,
    NODE_USE_ENV_PROXY: '1',
    HTTPS_PROXY: 'http://127.0.0.1:1',
  };
  const plainRequest = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "await fetch('https://github.com')"],
    { env: behindDeadProxy },
  );
  assert.notEqual(plainRequest.status, 0, 'request fails behind the proxy');

  const secondRun = runGet({ env: behindDeadProxy });
  assert.equal(secondRun.status, 0, 'second run succeeds behind the proxy');
  assert.equal(
    secondRun.stdout,
    firstRun.stdout,
    'second run prints the same path',
  );
});

test('get.mjs takes an argument as an error', () => {
  // The project has Hugo, so only the argument can make this run fail.
  const runWithArgument = runGet({ args: ['0.166.0'] });
  assert.notEqual(runWithArgument.status, 0, 'run with an argument fails');
});

test('get.mjs runs when called as the command `get-hugo`', () => {
  // The project has Hugo by now, so this run only prints its path.
  const commandRun = runCommand(project, 'get-hugo');
  assert.equal(
    commandRun.stdout,
    firstRun.stdout,
    'command prints the same path',
  );
});

test("get.mjs unpacks with the system's tool, not a dependency's command", (t) => {
  const projectWithStandIns = makeScratchProject();
  t.after(() => fs.rmSync(projectWithStandIns, { recursive: true }));
  // Stand-ins for a dependency's commands, which npm puts first on `PATH`.
  for (const tool of ['pkgutil', 'tar']) {
    fs.writeFileSync(
      path.join(projectWithStandIns, 'node_modules/.bin', tool),
      '#!/bin/sh\nexit 1\n',
      { mode: 0o755 },
    );
  }

  const commandRun = runCommand(projectWithStandIns, 'get-hugo');
  assert.equal(commandRun.status, 0, 'run succeeds');
});

test('get.mjs refuses an archive that does not match the checksums file', (t) => {
  const projectWithNoHugo = makeScratchProject();
  t.after(() => fs.rmSync(projectWithNoHugo, { recursive: true }));

  const refusedRun = spawnSync(
    process.execPath,
    [
      '--import',
      import.meta.resolve('./stand-in-network.mjs'),
      path.join('node_modules', packageName, 'get.mjs'),
    ],
    { cwd: projectWithNoHugo, encoding: 'utf8' },
  );

  assert.notEqual(refusedRun.status, 0, 'run fails');
  assert.match(
    refusedRun.stderr,
    /SHA-256/,
    'standard error gives the SHA-256 as the reason',
  );
  assert.ok(
    !fs.existsSync(path.join(projectWithNoHugo, 'node_modules/.cache')),
    'nothing is kept in the project',
  );
});
