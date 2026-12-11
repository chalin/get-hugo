import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test, { after, before, describe } from 'node:test';

import {
  makeScratchProject,
  packageName,
  runCommand,
  version,
} from './scratch-project.mjs';

describe('run-hugo.mjs, in a project that has no Hugo', () => {
  let project;

  // Runs run-hugo.mjs from a folder of the project, by its path from there.
  const runRunHugoFrom = (folder, toNodeModules) =>
    spawnSync(
      process.execPath,
      [`${toNodeModules}/${packageName}/run-hugo.mjs`, 'version'],
      { cwd: path.join(project, folder), encoding: 'utf8' },
    );

  before(() => {
    project = makeScratchProject();
    fs.mkdirSync(path.join(project, 'site'));
  });

  after(() => fs.rmSync(project, { recursive: true }));

  test('exits with status 1 and names the Hugo version', () => {
    const run = runRunHugoFrom('.', 'node_modules');

    assert.equal(run.status, 1, 'status is 1');
    assert.ok(
      run.stderr.includes(version),
      `standard error names Hugo ${version}`,
    );
  });

  test('gives the command that gets it', () => {
    for (const [folder, toNodeModules] of [
      ['.', 'node_modules'],
      ['site', '../node_modules'],
    ]) {
      const run = runRunHugoFrom(folder, toNodeModules);

      const stderrLines = run.stderr.split('\n').map((line) => line.trim());
      assert.ok(
        stderrLines.includes(`node ${toNodeModules}/${packageName}/get.mjs`),
        `command names get.mjs by its path from the folder "${folder}"`,
      );
    }
  });
});

describe('run-hugo.mjs, in a project that has Hugo', () => {
  let project;

  before(() => {
    project = makeScratchProject();
    // A stand-in, since run-hugo.mjs does not check the project's Hugo.
    // FIXME: a shell script, so not for Windows.
    const hugoPath = path.join(
      project,
      'node_modules/.cache',
      packageName,
      version,
      'hugo',
    );
    fs.mkdirSync(path.dirname(hugoPath), { recursive: true });
    fs.copyFileSync(
      path.join(import.meta.dirname, 'stand-in-hugo.sh'),
      hugoPath,
    );
    fs.chmodSync(hugoPath, 0o755);
  });

  after(() => fs.rmSync(project, { recursive: true }));

  test('runs it with the arguments given, and exits with its status', () => {
    const run = spawnSync(
      process.execPath,
      [`node_modules/${packageName}/run-hugo.mjs`, 'build', '--minify'],
      { cwd: project, encoding: 'utf8' },
    );

    assert.equal(
      run.stdout,
      'stand-in Hugo: build --minify\n',
      'Hugo gets the arguments, and its output is passed on',
    );
    assert.equal(run.status, 3, 'exit status is that of Hugo');
  });

  test('runs it when called as the command `run-hugo`', () => {
    const commandRun = runCommand(project, 'run-hugo', ['build', '--minify']);

    assert.equal(
      commandRun.stdout,
      'stand-in Hugo: build --minify\n',
      'Hugo gets the arguments, and its output is passed on',
    );
    assert.equal(commandRun.status, 3, 'exit status is that of Hugo');
  });

  test('passes a signal on to Hugo', async () => {
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
      // Sends the signal once the stand-in says that it is ready.
      const run = await new Promise((resolve) => {
        const runHugo = spawn(
          process.execPath,
          [
            `node_modules/${packageName}/run-hugo.mjs`,
            'wait-and-name-the-signal',
          ],
          { cwd: project },
        );
        let stdout = '';
        runHugo.stdout.setEncoding('utf8').on('data', (text) => {
          if (!stdout && text.includes('ready')) runHugo.kill(signal);
          stdout += text;
        });
        runHugo.on('close', (status) => resolve({ stdout, status }));
      });

      assert.ok(run.stdout.includes(`got ${signal}`), `Hugo gets ${signal}`);
      assert.equal(run.status, 5, 'exit status is that of Hugo');
    }
  });

  test('exits with 128 plus the signal number when a signal ends Hugo', () => {
    const run = spawnSync(
      process.execPath,
      [`node_modules/${packageName}/run-hugo.mjs`, 'end-by-a-signal'],
      { cwd: project },
    );

    assert.equal(run.status, 143, 'exit status is 128 plus that of SIGTERM');
  });
});
