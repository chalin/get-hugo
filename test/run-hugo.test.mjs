import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test, { after, before, describe } from 'node:test';

import {
  makeScratchProject,
  packageName,
  version,
} from './scratch-project.mjs';

describe('run-hugo.mjs, with no Hugo fetched', () => {
  let project;

  // Runs run-hugo.mjs from a folder of the project, by its path from there.
  const runHugo = (folder, toNodeModules) =>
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
    const run = runHugo('.', 'node_modules');

    assert.equal(run.status, 1, 'status is 1');
    assert.ok(
      run.stderr.includes(version),
      `standard error names Hugo ${version}`,
    );
  });

  test('gives the command that fetches it', () => {
    for (const [folder, toNodeModules] of [
      ['.', 'node_modules'],
      ['site', '../node_modules'],
    ]) {
      const run = runHugo(folder, toNodeModules);

      const lines = run.stderr.split('\n').map((line) => line.trim());
      assert.ok(
        lines.includes(`node ${toNodeModules}/${packageName}/get.mjs`),
        `command names get.mjs by its path from the folder "${folder}"`,
      );
    }
  });
});
