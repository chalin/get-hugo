import path from 'node:path';

import manifest from './package.json' with { type: 'json' };

console.log(
  path.join(
    import.meta.dirname,
    '../../.cache',
    manifest.name,
    manifest.version,
    'hugo',
  ),
);
