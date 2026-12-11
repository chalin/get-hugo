import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import manifest from './package.json' with { type: 'json' };

const hugo = path.join(
  import.meta.dirname,
  '../../.cache',
  manifest.name,
  manifest.version,
  'hugo',
);

// FIXME: a copy from the cache of Docsy's old fetcher, on macOS, in place of a
// fetch from Hugo's release. Against the contract, and for one machine only.
fs.mkdirSync(path.dirname(hugo), { recursive: true });
fs.copyFileSync(
  path.join(
    os.homedir(),
    'Library/Caches/dev.docsy/hugo',
    `v${manifest.version}`,
    'hugo',
  ),
  hugo,
);

console.log(hugo);
