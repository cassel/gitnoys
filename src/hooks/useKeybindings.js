import { useCallback } from 'react';
import { useInput } from 'ink';
import { useAppState } from '../state/context.jsx';
import {
  cyclePanel, moveCursor, setCursor, setMode, setDialog, clearDialog,
  openCommandPalette, closeCommandPalette, setSearch, clearSearch,
  cycleFileSection, setFileSection, setSelectedFile, setStatusMessage,
  setActivePanel, scrollDiff, setDiffScroll,
  navigateSubmodule, navigateBack,
} from '../state/actions.js';
import { stageFile, unstageFile, stageAll, discardFile, commit, commitAmend } from '../git/stage.js';
import { stashPush, stashPop } from '../git/stash.js';
import { push, pull, fetch } from '../git/remote.js';
import { undoLastAction } from '../git/rebase.js';
import { checkoutBranch, createBranch } from '../git/branch.js';

const PAGE_SIZE = 10;

export function useKeybindings({ refresh, refreshDiff, exit, getListLength, getSelectedItem, openTheme, isOverlayOpen }) {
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

    // Arrow / vim navigation
    if (key.upArrow || input === 'k') {
      const max = getListLength();
      dispatch(moveCursor(-1, max));
      return;
    }
    if (key.downArrow || input === 'j') {
      const max = getListLength();
      dispatch(moveCursor(1, max));
      return;
    }

    // Page Up / Page Down
    if (key.pageUp || (key.ctrl && input === 'u')) {
      const max = getListLength();
      dispatch(moveCursor(-PAGE_SIZE, max));
      return;
    }
    if (key.pageDown || (key.ctrl && input === 'd')) {
      const max = getListLength();
      dispatch(moveCursor(PAGE_SIZE, max));
      return;
    }

    // Home / End
    if (key.home || input === 'g') {
      dispatch(setCursor(0));
      return;
    }
    if (key.end || input === 'G') {
      const max = getListLength();
      dispatch(setCursor(Math.max(0, max - 1)));
      return;
    }

    // Direct panel jump: 1-4
    if (input === '1') { dispatch(setActivePanel('branches')); return; }
    if (input === '2') { dispatch(setActivePanel('files')); return; }
    if (input === '3') { dispatch(setActivePanel('commits')); return; }
    if (input === '4') { dispatch(setActivePanel('stash')); return; }

    // Section jump keys (files panel)
    if (input === 'u' && state.activePanel === 'files') {
      dispatch(setFileSection('unstaged'));
      return;
    }
    if (input === 'i' && state.activePanel === 'files') {
      dispatch(setFileSection('staged'));
      return;
    }
    if (input === 'n' && state.activePanel === 'files') {
      dispatch(setFileSection('untracked'));
      return;
    }

    // Diff scroll: [ and ] or < and >
    if (input === '[' || input === '<') {
      dispatch(scrollDiff(-PAGE_SIZE));
      return;
    }
    if (input === ']' || input === '>') {
      dispatch(scrollDiff(PAGE_SIZE));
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

    // Backspace / h: navigate back from submodule
    if ((key.backspace || key.delete) && state.git.cwdStack.length > 0) {
      dispatch(navigateBack());
      dispatch(setStatusMessage('Back to parent repo'));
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

    // Theme selector
    if (input === 't') { openTheme?.(); return; }

    // Command palette
    if (key.ctrl && input === 'p') {
      dispatch(openCommandPalette());
      return;
    }

    // Help
    if (input === '?') {
      dispatch(setDialog({
        type: 'confirm',
        title: 'gitNOYS Keybindings',
        message: [
          'NAVIGATION',
          '  Tab ........... cycle panels',
          '  1-4 ........... jump to panel',
          '  j/k or arrows . navigate list',
          '  PgUp/PgDn ..... jump 10 items',
          '  g/G ........... first / last',
          '  Enter ......... select / open submodule',
          '  Backspace ..... back from submodule',
          '',
          'FILES SECTIONS',
          '  u ............. unstaged',
          '  i ............. staged',
          '  n ............. untracked',
          '',
          'DIFF',
          '  [ / ] ......... scroll diff',
          '',
          'STAGING & COMMIT',
          '  Space ......... stage / unstage file',
          '  a ............. stage all files',
          '  c ............. commit',
          '  C ............. amend last commit',
          '  d ............. discard changes',
          '',
          'REMOTE',
          '  p ............. push',
          '  P ............. pull',
          '  f ............. fetch',
          '',
          'BRANCH & STASH',
          '  b ............. new branch',
          '  s ............. stash push',
          '  S ............. stash pop',
          '  z ............. undo (reflog)',
          '',
          'UI',
          '  t ............. change theme',
          '  / ............. search',
          '  Ctrl+P ........ command palette',
          '  R ............. refresh',
          '  ? ............. this help',
          '  q ............. quit',
        ].join('\n'),
        width: 50,
      }));
      return;
    }
  }, [state, dispatch, cwd, exit, refresh, runGitAction, getListLength]);

  const handleSelect = useCallback(async () => {
    const item = getSelectedItem();
    if (!item) return;

    if (state.activePanel === 'files') {
      // Submodule: navigate into it
      if (item.isSubmodule) {
        const { join } = await import('path');
        const subCwd = join(cwd, item.file);
        dispatch(navigateSubmodule(subCwd));
        dispatch(setStatusMessage(`Entered submodule: ${item.file}`));
        return;
      }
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
    // Escape: close overlays, or navigate back from submodule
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
      if (state.mode === 'normal' && state.git.cwdStack.length > 0) {
        dispatch(navigateBack());
        dispatch(setStatusMessage('Back to parent repo'));
        return;
      }
      return;
    }

    if (state.mode === 'normal' && !isOverlayOpen?.()) {
      handleNormalMode(input, key);
    }
    // Input/confirm/search/command modes are handled by their respective overlay components
  });
}
