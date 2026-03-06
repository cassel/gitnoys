import { exec } from './exec.js';

export async function push(cwd, remote = 'origin', branch) {
  const args = ['push', remote];
  if (branch) args.push(branch);
  return exec(args, { cwd });
}

export async function pull(cwd, remote = 'origin', branch) {
  const args = ['pull', remote];
  if (branch) args.push(branch);
  return exec(args, { cwd });
}

export async function fetch(cwd, remote = '--all') {
  return exec(['fetch', remote], { cwd });
}

export async function getRemotes(cwd) {
  const { stdout } = await exec(['remote', '-v'], { cwd });
  const remotes = new Map();

  for (const line of stdout.trim().split('\n')) {
    if (!line) continue;
    const match = line.match(/^(\S+)\t(\S+)\s+\((\w+)\)/);
    if (match) {
      const [, name, url, type] = match;
      if (!remotes.has(name)) remotes.set(name, { name, fetchUrl: '', pushUrl: '' });
      const entry = remotes.get(name);
      if (type === 'fetch') entry.fetchUrl = url;
      if (type === 'push') entry.pushUrl = url;
    }
  }

  return Array.from(remotes.values());
}
