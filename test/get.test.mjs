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

test('get.mjs, as a fix of the package, gets the Hugo of its version without the `-patch.N`', (t) => {
  const projectOfAFix = makeScratchProject({
    installedVersion: `${version}-patch.1`,
  });
  t.after(() => fs.rmSync(projectOfAFix, { recursive: true }));

  const run = spawnSync(
    process.execPath,
    [path.join('node_modules', packageName, 'get.mjs')],
    { cwd: projectOfAFix, encoding: 'utf8' },
  );

  assert.equal(
    run.stdout.trim(),
    path.join(
      projectOfAFix,
      'node_modules/.cache',
      packageName,
      version,
      'hugo',
    ),
    "path names Hugo's version",
  );
});

// Runs get.mjs with stand-ins for the network and the clock. Each request gets
// the next of the outcomes, a status or 'no response', then a file that the
// checksums file does not list.
const runGetBehindStandIns = (projectWithNoHugo, outcomes = []) =>
  spawnSync(
    process.execPath,
    [
      '--import',
      import.meta.resolve('./stand-in-network.mjs'),
      path.join('node_modules', packageName, 'get.mjs'),
    ],
    {
      cwd: projectWithNoHugo,
      encoding: 'utf8',
      env: { ...process.env, STAND_IN_OUTCOMES: JSON.stringify(outcomes) },
    },
  );

const linesOf = (text) => text.trim().split('\n');
const waitsNamedIn = (lines) => lines.map((line) => line.match(/\d+ s\b/)?.[0]);

test('get.mjs makes a failed request again', (t) => {
  const projectWithNoHugo = makeScratchProject();
  t.after(() => fs.rmSync(projectWithNoHugo, { recursive: true }));

  const run = runGetBehindStandIns(projectWithNoHugo, ['no response', 503]);

  const lines = linesOf(run.stderr);
  assert.deepEqual(
    waitsNamedIn(lines.slice(0, -1)),
    ['1 s', '5 s'],
    'standard error has a line for each failed try, with its wait',
  );
  // The third try gets the file that the checksums file does not list.
  assert.match(lines.at(-1), /SHA-256/, 'third try gets a response');
});

test('get.mjs gives up on a request that keeps failing, and gives the cause', (t) => {
  const projectWithNoHugo = makeScratchProject();
  t.after(() => fs.rmSync(projectWithNoHugo, { recursive: true }));

  const run = runGetBehindStandIns(projectWithNoHugo, [503, 503, 503, 503]);

  assert.notEqual(run.status, 0, 'run fails');
  const lines = linesOf(run.stderr);
  assert.deepEqual(
    waitsNamedIn(lines.slice(0, -1)),
    ['1 s', '5 s', '10 s'],
    'request is made again three times, after waits of 1, 5 and 10 s',
  );
  assert.match(lines.at(-1), /503/, 'last line gives the cause');
});

test('get.mjs takes a status of 404 as final', (t) => {
  const projectWithNoHugo = makeScratchProject();
  t.after(() => fs.rmSync(projectWithNoHugo, { recursive: true }));

  const run = runGetBehindStandIns(projectWithNoHugo, [404]);

  assert.notEqual(run.status, 0, 'run fails');
  assert.deepEqual(
    linesOf(run.stderr).map((line) => /404/.test(line)),
    [true],
    'standard error is one line, which names the status',
  );
});

test('get.mjs refuses an archive that does not match the checksums file', (t) => {
  const projectWithNoHugo = makeScratchProject();
  t.after(() => fs.rmSync(projectWithNoHugo, { recursive: true }));

  const refusedRun = runGetBehindStandIns(projectWithNoHugo);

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
