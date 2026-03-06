import { exec } from './exec.js';
import { writeFileSync, unlinkSync, chmodSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

export async function rebaseOnto(cwd, branch) {
  return exec(['rebase', branch], { cwd });
}

export async function rebaseAbort(cwd) {
  return exec(['rebase', '--abort'], { cwd });
}

export async function rebaseContinue(cwd) {
  return exec(['rebase', '--continue'], { cwd });
}

// Interactive rebase using GIT_SEQUENCE_EDITOR trick
// actions: array of { hash, action } where action is pick/squash/reword/edit/drop/fixup
export async function rebaseInteractive(cwd, onto, actions) {
  // Create a script that replaces the todo list
  const todoContent = actions.map((a) => `${a.action} ${a.hash}`).join('\n') + '\n';
  const scriptPath = join(tmpdir(), `gitnoys-rebase-${Date.now()}.js`);

  const script = `
import { writeFileSync } from 'fs';
writeFileSync(process.argv[2], ${JSON.stringify(todoContent)});
`;

  writeFileSync(scriptPath, script);
  chmodSync(scriptPath, 0o755);

  try {
    const result = await exec(['rebase', '-i', onto], {
      cwd,
      env: {
        ...process.env,
        GIT_SEQUENCE_EDITOR: `node ${scriptPath}`,
      },
    });
    return result;
  } finally {
    try { unlinkSync(scriptPath); } catch {}
  }
}

export async function undoLastAction(cwd) {
  // Use reflog to undo
  return exec(['reset', '--soft', 'HEAD@{1}'], { cwd });
}
