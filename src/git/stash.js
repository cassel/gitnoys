import { exec } from './exec.js';

export async function listStashes(cwd) {
  const { stdout, exitCode } = await exec(
    ['stash', 'list', '--format=%gd\t%gs'],
    { cwd }
  );

  if (exitCode !== 0 || !stdout.trim()) return [];

  return stdout.trim().split('\n').map((line) => {
    const [ref, message] = line.split('\t');
    const index = parseInt(ref.match(/\{(\d+)\}/)?.[1] || '0', 10);
    return { ref, index, message: message || '' };
  });
}

export async function stashPush(cwd, message) {
  const args = ['stash', 'push'];
  if (message) args.push('-m', message);
  return exec(args, { cwd });
}

export async function stashPop(cwd, index = 0) {
  return exec(['stash', 'pop', `stash@{${index}}`], { cwd });
}

export async function stashApply(cwd, index = 0) {
  return exec(['stash', 'apply', `stash@{${index}}`], { cwd });
}

export async function stashDrop(cwd, index = 0) {
  return exec(['stash', 'drop', `stash@{${index}}`], { cwd });
}
