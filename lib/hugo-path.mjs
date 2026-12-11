import path from 'node:path';

import manifest from '../package.json' with { type: 'json' };

// The path of the project's Hugo, in the node_modules that holds the package.
export const hugoPath = path.join(
  import.meta.dirname,
  '../../../.cache',
  manifest.name,
  manifest.version,
  process.platform === 'win32' ? 'hugo.exe' : 'hugo',
);
