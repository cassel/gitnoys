import { exec } from './exec.js';

export async function getBlame(cwd, file) {
  const { stdout, exitCode } = await exec(
    ['blame', '--porcelain', '--', file],
    { cwd }
  );

  if (exitCode !== 0 || !stdout.trim()) return [];

  const lines = stdout.split('\n');
  const result = [];
  let current = null;
  const commits = {};

  for (const line of lines) {
    // New blame entry: hash origLine finalLine [numLines]
    const headerMatch = line.match(/^([0-9a-f]{40}) (\d+) (\d+)/);
    if (headerMatch) {
      current = {
        hash: headerMatch[1],
        shortHash: headerMatch[1].slice(0, 7),
        origLine: parseInt(headerMatch[2], 10),
        finalLine: parseInt(headerMatch[3], 10),
        author: '',
        date: '',
        content: '',
      };
      continue;
    }

    if (!current) continue;

    if (line.startsWith('author ')) {
      current.author = line.slice(7);
      if (!commits[current.hash]) commits[current.hash] = {};
      commits[current.hash].author = current.author;
    } else if (line.startsWith('author-time ')) {
      const ts = parseInt(line.slice(12), 10);
      current.date = new Date(ts * 1000).toISOString().slice(0, 10);
      if (commits[current.hash]) commits[current.hash].date = current.date;
    } else if (line.startsWith('\t')) {
      current.content = line.slice(1);
      // Fill in from cache if missing
      if (!current.author && commits[current.hash]) {
        current.author = commits[current.hash].author || '';
        current.date = commits[current.hash].date || '';
      }
      result.push({ ...current });
      current = null;
    }
  }

  return result;
}
