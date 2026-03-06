import { execFile as _execFile } from 'child_process';

export function exec(args, opts = {}) {
  const cwd = opts.cwd || process.cwd();
  const env = opts.env || process.env;

  return new Promise((resolve) => {
    _execFile('git', args, { cwd, env, maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        stdout: stdout || '',
        stderr: stderr || '',
        exitCode: error ? (error.code ?? 1) : 0,
      });
    });
  });
}
