import { exec } from './exec.js';

export async function stageFile(cwd, file) {
  return exec(['add', '--', file], { cwd });
}

export async function stageAll(cwd) {
  return exec(['add', '-A'], { cwd });
}

export async function unstageFile(cwd, file) {
  return exec(['restore', '--staged', '--', file], { cwd });
}

export async function unstageAll(cwd) {
  return exec(['reset', 'HEAD'], { cwd });
}

export async function discardFile(cwd, file) {
  return exec(['checkout', '--', file], { cwd });
}

export async function discardUntracked(cwd, file) {
  // Use rm for untracked files
  const { execFile } = await import('child_process');
  const path = await import('path');
  const fullPath = path.join(cwd, file);
  const fs = await import('fs/promises');
  await fs.unlink(fullPath);
  return { stdout: '', stderr: '', exitCode: 0 };
}

export async function commit(cwd, message) {
  return exec(['commit', '-m', message], { cwd });
}

export async function commitAmend(cwd, message) {
  const args = ['commit', '--amend'];
  if (message) args.push('-m', message);
  else args.push('--no-edit');
  return exec(args, { cwd });
}

export async function stageHunk(cwd, patchText) {
  // Apply a patch to the index using git apply --cached
  const { execFile: _execFile } = await import('child_process');
  return new Promise((resolve) => {
    const proc = _execFile('git', ['apply', '--cached', '-'], { cwd }, (error, stdout, stderr) => {
      resolve({
        stdout: stdout || '',
        stderr: stderr || '',
        exitCode: error ? (error.code ?? 1) : 0,
      });
    });
    proc.stdin.write(patchText);
    proc.stdin.end();
  });
}
