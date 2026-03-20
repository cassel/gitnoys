import { exec } from './exec.js';

// Parse git status --porcelain=v2 --branch
export async function getStatus(cwd) {
  const { stdout, exitCode } = await exec(
    ['status', '--porcelain=v2', '--branch'],
    { cwd }
  );

  if (exitCode !== 0) {
    return { branch: null, upstream: null, ahead: 0, behind: 0, staged: [], unstaged: [], untracked: [] };
  }

  const lines = stdout.split('\n');
  let branch = null;
  let upstream = null;
  let ahead = 0;
  let behind = 0;
  const staged = [];
  const unstaged = [];
  const untracked = [];

  for (const line of lines) {
    if (!line) continue;

    // Branch headers
    if (line.startsWith('# branch.head ')) {
      branch = line.slice(14);
    } else if (line.startsWith('# branch.upstream ')) {
      upstream = line.slice(18);
    } else if (line.startsWith('# branch.ab ')) {
      const match = line.match(/\+(\d+) -(\d+)/);
      if (match) {
        ahead = parseInt(match[1], 10);
        behind = parseInt(match[2], 10);
      }
    }
    // Ordinary changed entry
    else if (line.startsWith('1 ')) {
      const parts = line.split(' ');
      // parts[1] = XY, parts[2] = sub
      const xy = parts[1];
      const sub = parts[2];
      const path = parts.slice(8).join(' ');
      const indexStatus = xy[0];
      const worktreeStatus = xy[1];
      const isSubmodule = sub.startsWith('S');

      if (indexStatus !== '.') {
        staged.push({ file: path, status: indexStatus, isSubmodule });
      }
      if (worktreeStatus !== '.') {
        unstaged.push({ file: path, status: worktreeStatus, isSubmodule });
      }
    }
    // Renamed/copied entry
    else if (line.startsWith('2 ')) {
      const parts = line.split(' ');
      const xy = parts[1];
      const pathPart = parts.slice(9).join(' ');
      const paths = pathPart.split('\t');
      const newPath = paths[0];
      const oldPath = paths[1] || newPath;
      const indexStatus = xy[0];
      const worktreeStatus = xy[1];

      if (indexStatus !== '.') {
        staged.push({ file: newPath, oldFile: oldPath, status: indexStatus });
      }
      if (worktreeStatus !== '.') {
        unstaged.push({ file: newPath, oldFile: oldPath, status: worktreeStatus });
      }
    }
    // Unmerged entry
    else if (line.startsWith('u ')) {
      const parts = line.split(' ');
      const path = parts.slice(10).join(' ');
      unstaged.push({ file: path, status: 'U' });
    }
    // Untracked
    else if (line.startsWith('? ')) {
      untracked.push({ file: line.slice(2), status: '?' });
    }
  }

  return { branch, upstream, ahead, behind, staged, unstaged, untracked };
}
