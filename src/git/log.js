import { exec } from './exec.js';

const DELIM = '\x1f'; // unit separator (safe for execFile)
const FORMAT = ['%H', '%h', '%an', '%ar', '%s', '%D', '%P'].join(DELIM);

export async function getLog(cwd, { maxCount = 500, ref } = {}) {
  const args = [
    'log',
    `--format=${FORMAT}`,
    `--max-count=${maxCount}`,
    '--decorate=short',
  ];
  if (ref) args.push(ref);

  const { stdout, exitCode } = await exec(args, { cwd });

  if (exitCode !== 0 || !stdout.trim()) {
    return [];
  }

  return stdout.trim().split('\n').map((line) => {
    const [hash, shortHash, author, date, subject, refs, parents] = line.split(DELIM);
    return {
      hash,
      shortHash,
      author,
      date,
      subject,
      refs: refs ? parseRefs(refs) : [],
      parents: parents ? parents.split(' ').filter(Boolean) : [],
    };
  });
}

function parseRefs(refStr) {
  return refStr.split(',').map((r) => r.trim()).filter(Boolean).map((r) => {
    if (r.startsWith('HEAD -> ')) return { type: 'head', name: r.slice(8) };
    if (r.startsWith('tag: ')) return { type: 'tag', name: r.slice(5) };
    if (r.includes('/')) return { type: 'remote', name: r };
    return { type: 'branch', name: r };
  });
}
