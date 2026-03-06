import { useCallback, useEffect } from 'react';
import { useAppState } from '../state/context.jsx';
import { setGitData, setLoading, setStatusMessage } from '../state/actions.js';
import { getStatus } from '../git/status.js';
import { getLog } from '../git/log.js';
import { getBranches } from '../git/branch.js';
import { listStashes } from '../git/stash.js';
import { getDiff } from '../git/diff.js';
import { exec } from '../git/exec.js';

export function useGitData() {
  const { state, dispatch } = useAppState();
  const cwd = state.git.cwd;

  const refresh = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const [status, commits, branches, stashes, repoInfo] = await Promise.all([
        getStatus(cwd),
        getLog(cwd),
        getBranches(cwd),
        listStashes(cwd),
        getRepoInfo(cwd),
      ]);

      dispatch(setGitData({
        status,
        commits,
        branches,
        stashes,
        repoName: repoInfo.name,
      }));
    } catch (err) {
      dispatch(setStatusMessage(`Error: ${err.message}`));
    } finally {
      dispatch(setLoading(false));
    }
  }, [cwd, dispatch]);

  const refreshDiff = useCallback(async (file, staged = false) => {
    if (!file) {
      dispatch(setGitData({ diff: [] }));
      return;
    }
    try {
      const diff = await getDiff(cwd, { staged, file });
      dispatch(setGitData({ diff }));
    } catch {
      dispatch(setGitData({ diff: [] }));
    }
  }, [cwd, dispatch]);

  // Initial load
  useEffect(() => {
    refresh();
  }, [refresh]);

  return { refresh, refreshDiff };
}

async function getRepoInfo(cwd) {
  const { stdout } = await exec(['rev-parse', '--show-toplevel'], { cwd });
  const fullPath = stdout.trim();
  const name = fullPath.split('/').pop() || 'unknown';
  return { name, path: fullPath };
}
