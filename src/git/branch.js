import { exec } from './exec.js';

const FORMAT = '%(refname:short)\t%(objectname:short)\t%(upstream:short)\t%(upstream:track)\t%(HEAD)';

export async function getBranches(cwd) {
  const { stdout, exitCode } = await exec(
    ['branch', '-a', `--format=${FORMAT}`],
    { cwd }
  );

  if (exitCode !== 0) return { local: [], remote: [] };

  const local = [];
  const remote = [];

  for (const line of stdout.trim().split('\n')) {
    if (!line) continue;
    const [name, hash, upstream, track, head] = line.split('\t');

    const isCurrent = head === '*';
    const isRemote = name.startsWith('remotes/');
    const displayName = isRemote ? name.replace(/^remotes\//, '') : name;

    let ahead = 0;
    let behind = 0;
    if (track) {
      const aheadMatch = track.match(/ahead (\d+)/);
      const behindMatch = track.match(/behind (\d+)/);
      if (aheadMatch) ahead = parseInt(aheadMatch[1], 10);
      if (behindMatch) behind = parseInt(behindMatch[1], 10);
    }

    const entry = { name: displayName, hash, upstream: upstream || null, ahead, behind, isCurrent, isRemote };

    if (isRemote) {
      remote.push(entry);
    } else {
      local.push(entry);
    }
  }

  return { local, remote };
}

export async function createBranch(cwd, name, startPoint) {
  const args = ['checkout', '-b', name];
  if (startPoint) args.push(startPoint);
  return exec(args, { cwd });
}

export async function deleteBranch(cwd, name, force = false) {
  return exec(['branch', force ? '-D' : '-d', name], { cwd });
}

export async function checkoutBranch(cwd, name) {
  return exec(['checkout', name], { cwd });
}

export async function mergeBranch(cwd, name) {
  return exec(['merge', name], { cwd });
}

export async function renameBranch(cwd, oldName, newName) {
  return exec(['branch', '-m', oldName, newName], { cwd });
}
