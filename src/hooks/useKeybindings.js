import { useCallback } from 'react';
import { useInput } from 'ink';
import { useAppState } from '../state/context.jsx';
import {
  cyclePanel, moveCursor, setMode, setDialog, clearDialog,
  openCommandPalette, closeCommandPalette, setSearch, clearSearch,
  cycleFileSection, setSelectedFile, setStatusMessage,
} from '../state/actions.js';
import { stageFile, unstageFile, stageAll, discardFile, commit, commitAmend } from '../git/stage.js';
import { stashPush, stashPop } from '../git/stash.js';
import { push, pull, fetch } from '../git/remote.js';
import { undoLastAction } from '../git/rebase.js';
import { checkoutBranch, createBranch } from '../git/branch.js';

export function useKeybindings({ refresh, refreshDiff, exit, getListLength, getSelectedItem }) {
  const { state, dispatch } = useAppState();
  const cwd = state.git.cwd;

  const runGitAction = useCallback(async (label, fn) => {
    dispatch(setStatusMessage(`Running: ${label}...`));
    try {
      const result = await fn();
      if (result.exitCode !== 0) {
        dispatch(setStatusMessage(`Error: ${result.stderr.split('\n')[0]}`));
      } else {
        dispatch(setStatusMessage(`Done: ${label}`));
      }
      await refresh();
    } catch (err) {
      dispatch(setStatusMessage(`Error: ${err.message}`));
    }
  }, [cwd, dispatch, refresh]);

  const handleNormalMode = useCallback((input, key) => {
    // Quit
    if (input === 'q') { exit(); return; }

    // Tab: cycle panels
    if (key.tab) {
      dispatch(cyclePanel(key.shift ? -1 : 1));
      return;
    }

    // Arrow navigation
    if (key.upArrow || key.downArrow) {
      const delta = key.downArrow ? 1 : -1;
      const max = getListLength();
      dispatch(moveCursor(delta, max));
      return;
    }

    // Enter: select item
    if (key.return) {
      handleSelect();
      return;
    }

    // Space: stage/unstage file
    if (input === ' ' && state.activePanel === 'files') {
      handleToggleStage();
      return;
    }

    // Section cycling in files panel
    if (input === '\t' && state.activePanel === 'files') {
      dispatch(cycleFileSection());
      return;
    }

    // Git action hotkeys
    if (input === 'a') { runGitAction('stage all', () => stageAll(cwd)); return; }
    if (input === 'c') { promptCommit(); return; }
    if (input === 'C') { promptAmend(); return; }
    if (input === 'd') { handleDiscard(); return; }
    if (input === 'p') { runGitAction('push', () => push(cwd)); return; }
    if (input === 'P') { runGitAction('pull', () => pull(cwd)); return; }
    if (input === 'f') { runGitAction('fetch', () => fetch(cwd)); return; }
    if (input === 's') { runGitAction('stash', () => stashPush(cwd)); return; }
    if (input === 'S') { runGitAction('stash pop', () => stashPop(cwd)); return; }
    if (input === 'b') { promptNewBranch(); return; }
    if (input === 'z') { runGitAction('undo', () => undoLastAction(cwd)); return; }
    if (input === 'R') { refresh(); return; }

    // Search
    if (input === '/') {
      dispatch(setSearch({ active: true, query: '', results: [] }));
      return;
    }

    // Command palette
    if (key.ctrl && input === 'p') {
      dispatch(openCommandPalette());
      return;
    }

    // Help
    if (input === '?') {
      dispatch(setDialog({
        type: 'confirm',
        title: 'Keybindings',
        message: [
          'Tab: cycle panels  Space: stage/unstage',
          'a: stage all  c: commit  C: amend  d: discard',
          'p: push  P: pull  f: fetch  s: stash  S: stash pop',
          'b: new branch  z: undo  R: refresh  /: search',
          'Ctrl+P: command palette  q: quit  ?: help',
        ].join('\n'),
      }));
      return;
    }
  }, [state, dispatch, cwd, exit, refresh, runGitAction, getListLength]);

  const handleSelect = useCallback(async () => {
    const item = getSelectedItem();
    if (!item) return;

    if (state.activePanel === 'files') {
      dispatch(setSelectedFile(item.file, state.panels.files.section === 'staged'));
      await refreshDiff(item.file, state.panels.files.section === 'staged');
    } else if (state.activePanel === 'branches') {
      if (!item.isRemote) {
        runGitAction(`checkout ${item.name}`, () => checkoutBranch(cwd, item.name));
      }
    }
  }, [state, dispatch, cwd, refresh, refreshDiff, getSelectedItem, runGitAction]);

  const handleToggleStage = useCallback(async () => {
    const item = getSelectedItem();
    if (!item) return;
    const section = state.panels.files.section;
    if (section === 'unstaged' || section === 'untracked') {
      await runGitAction(`stage ${item.file}`, () => stageFile(cwd, item.file));
    } else if (section === 'staged') {
      await runGitAction(`unstage ${item.file}`, () => unstageFile(cwd, item.file));
    }
  }, [state, cwd, getSelectedItem, runGitAction]);

  const handleDiscard = useCallback(() => {
    const item = getSelectedItem();
    if (!item) return;
    dispatch(setDialog({
      type: 'confirm',
      title: 'Discard Changes',
      message: `Discard changes to ${item.file}?`,
      onConfirm: async () => {
        dispatch(clearDialog());
        await runGitAction(`discard ${item.file}`, () => discardFile(cwd, item.file));
      },
    }));
  }, [state, dispatch, cwd, getSelectedItem, runGitAction]);

  const promptCommit = useCallback(() => {
    dispatch(setDialog({
      type: 'input',
      title: 'Commit Message',
      message: 'Enter commit message:',
      value: '',
      onConfirm: async (msg) => {
        dispatch(clearDialog());
        if (msg.trim()) {
          await runGitAction('commit', () => commit(cwd, msg));
        }
      },
    }));
  }, [dispatch, cwd, runGitAction]);

  const promptAmend = useCallback(() => {
    dispatch(setDialog({
      type: 'confirm',
      title: 'Amend Commit',
      message: 'Amend the last commit?',
      onConfirm: async () => {
        dispatch(clearDialog());
        await runGitAction('amend', () => commitAmend(cwd));
      },
    }));
  }, [dispatch, cwd, runGitAction]);

  const promptNewBranch = useCallback(() => {
    dispatch(setDialog({
      type: 'input',
      title: 'New Branch',
      message: 'Branch name:',
      value: '',
      onConfirm: async (name) => {
        dispatch(clearDialog());
        if (name.trim()) {
          await runGitAction(`create branch ${name}`, () => createBranch(cwd, name));
        }
      },
    }));
  }, [dispatch, cwd, runGitAction]);

  useInput((input, key) => {
    // Escape always closes overlays
    if (key.escape) {
      if (state.mode === 'input' || state.mode === 'confirm') {
        dispatch(clearDialog());
        return;
      }
      if (state.mode === 'search') {
        dispatch(clearSearch());
        return;
      }
      if (state.mode === 'command') {
        dispatch(closeCommandPalette());
        return;
      }
      return;
    }

    if (state.mode === 'normal') {
      handleNormalMode(input, key);
    }
    // Input/confirm/search/command modes are handled by their respective overlay components
  });
}
