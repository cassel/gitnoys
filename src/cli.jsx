import React from 'react';
import { render } from 'ink';
import App from './app.jsx';

// Enter alternate screen buffer and hide cursor
process.stdout.write('\x1b[?1049h\x1b[?25l');

const cleanup = () => {
  process.stdout.write('\x1b[?1049l\x1b[?25h');
};

process.on('exit', cleanup);
process.on('SIGINT', () => {
  cleanup();
  process.exit(0);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(0);
});

const { waitUntilExit } = render(<App />);
await waitUntilExit();
cleanup();
process.exit(0);
