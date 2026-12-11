import path from 'node:path';

import manifest from '../package.json' with { type: 'json' };

// The version of the project's Hugo: the package's own, without the
// `-patch.N` of a fix.
export const hugoVersion = manifest.version.replace(/-patch\.\d+$/, '');

// The path of the project's Hugo, in the node_modules that holds the package.
export const hugoPath = path.join(
  import.meta.dirname,
  '../../../.cache',
  manifest.name,
  hugoVersion,
  process.platform === 'win32' ? 'hugo.exe' : 'hugo',
);
