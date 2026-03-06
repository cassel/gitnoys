import { exec } from './exec.js';

export async function getDiff(cwd, { staged = false, file } = {}) {
  const args = ['diff'];
  if (staged) args.push('--cached');
  if (file) args.push('--', file);

  const { stdout } = await exec(args, { cwd });
  if (!stdout.trim()) return [];

  return parseDiff(stdout);
}

export async function getDiffForCommit(cwd, hash) {
  const { stdout } = await exec(['diff', `${hash}~1`, hash], { cwd });
  if (!stdout.trim()) return [];
  return parseDiff(stdout);
}

export function parseDiff(raw) {
  const files = [];
  const fileSections = raw.split(/^diff --git /m).filter(Boolean);

  for (const section of fileSections) {
    const lines = section.split('\n');
    const headerMatch = lines[0]?.match(/a\/(.+?) b\/(.+)/);
    const oldFile = headerMatch?.[1] || '';
    const newFile = headerMatch?.[2] || '';
    const hunks = [];
    let currentHunk = null;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('@@')) {
        const match = line.match(/@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)/);
        if (match) {
          currentHunk = {
            header: line,
            oldStart: parseInt(match[1], 10),
            oldCount: parseInt(match[2] || '1', 10),
            newStart: parseInt(match[3], 10),
            newCount: parseInt(match[4] || '1', 10),
            context: match[5] || '',
            lines: [],
          };
          hunks.push(currentHunk);
        }
        continue;
      }

      if (!currentHunk) continue;

      if (line.startsWith('+')) {
        currentHunk.lines.push({ type: 'add', content: line.slice(1) });
      } else if (line.startsWith('-')) {
        currentHunk.lines.push({ type: 'remove', content: line.slice(1) });
      } else if (line.startsWith(' ') || line === '') {
        currentHunk.lines.push({ type: 'context', content: line.slice(1) });
      } else if (line.startsWith('\\')) {
        currentHunk.lines.push({ type: 'info', content: line });
      }
    }

    files.push({ oldFile, newFile, hunks });
  }

  return files;
}

// Word-level diff: tokenize two lines and find changed tokens
export function wordDiff(oldLine, newLine) {
  const oldTokens = tokenize(oldLine);
  const newTokens = tokenize(newLine);
  const lcs = computeLCS(oldTokens, newTokens);

  const oldResult = markChanges(oldTokens, lcs, 'old');
  const newResult = markChanges(newTokens, lcs, 'new');

  return { oldTokens: oldResult, newTokens: newResult };
}

function tokenize(line) {
  // Split on word boundaries, keeping whitespace and punctuation as separate tokens
  return line.match(/\S+|\s+/g) || [];
}

function computeLCS(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to find LCS indices
  const result = new Set();
  let i = m, j = n;
  const aIndices = new Set();
  const bIndices = new Set();

  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      aIndices.add(i - 1);
      bIndices.add(j - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return { aIndices, bIndices };
}

function markChanges(tokens, lcs, side) {
  const indices = side === 'old' ? lcs.aIndices : lcs.bIndices;
  return tokens.map((token, i) => ({
    text: token,
    changed: !indices.has(i),
  }));
}
