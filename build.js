import { build } from 'esbuild';
import { writeFileSync, readFileSync, chmodSync } from 'fs';

await build({
  entryPoints: ['src/cli.jsx'],
  outfile: 'dist/cli.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node18',
  jsx: 'automatic',
  external: ['react', 'react/*', 'ink', 'yoga-layout'],
});

// Add shebang and make executable
const cli = readFileSync('dist/cli.js', 'utf8');
writeFileSync('dist/cli.js', '#!/usr/bin/env node\n' + cli);
chmodSync('dist/cli.js', 0o755);
