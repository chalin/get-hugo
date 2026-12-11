import path from 'node:path';

import manifest from './package.json' with { type: 'json' };

// FIXME: it says this whether or not Hugo is fetched, and it runs no Hugo yet.
const get = path
  .relative(process.cwd(), path.join(import.meta.dirname, 'get.mjs'))
  .replaceAll(path.sep, '/');
console.error(
  `run-hugo.mjs: Hugo ${manifest.version} is not installed in this project. To get it, run:\n  node ${get}`,
);
process.exit(1);
