import React, { useCallback, useMemo, useEffect } from 'react';
import { Box, Text, useApp } from 'ink';
import { AppProvider, useAppState } from './state/context.jsx';
import {
  cyclePanel, moveCursor, setDialog, clearDialog,
  openCommandPalette, closeCommandPalette, updateCommandQuery,
  setSearch, clearSearch, setSelectedFile, setStatusMessage,
  setMode, cycleFileSection, setGitData,
} from './state/actions.js';
import { useGitData } from './hooks/useGitData.js';
import { useTerminalSize } from './hooks/useTerminalSize.js';
import { useKeybindings } from './hooks/useKeybindings.js';
import { Panel } from './components/Panel.jsx';
import { Header } from './components/Header.jsx';
import { StatusBar } from './components/StatusBar.jsx';
import { BranchPanel, getBranchListLength } from './components/BranchPanel.jsx';
import { CommitPanel } from './components/CommitPanel.jsx';
import { FilesPanel, getFilesListLength, getFileItem } from './components/FilesPanel.jsx';
import { DiffPanel } from './components/DiffPanel.jsx';
import { StashPanel } from './components/StashPanel.jsx';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { InputDialog } from './components/InputDialog.jsx';
import { CommandPalette } from './components/CommandPalette.jsx';
import { SearchOverlay } from './components/SearchOverlay.jsx';
import { C } from './theme.js';
import { stageAll, stageFile, unstageFile, discardFile, commit, commitAmend } from './git/stage.js';
import { stashPush, stashPop, stashApply } from './git/stash.js';
import { push, pull, fetch } from './git/remote.js';
import { undoLastAction } from './git/rebase.js';
import { checkoutBranch, createBranch } from './git/branch.js';
import { getDiff } from './git/diff.js';

function GitApp() {
  const { exit } = useApp();
  const { state, dispatch } = useAppState();
  const { cols, rows } = useTerminalSize();
  const { refresh, refreshDiff } = useGitData();

  const { git, activePanel, mode, dialog, commandPalette, search, statusMessage, loading } = state;
  const cwd = git.cwd;

  // Layout calculations
  const leftW = Math.max(20, Math.floor(cols * 0.22));
  const rightW = Math.max(20, Math.floor(cols * 0.35));
  const centerW = Math.max(20, cols - leftW - rightW);
  const headerH = 3;
  const statusBarH = 1;
  const mainH = Math.max(6, rows - headerH - statusBarH);
  const branchH = Math.floor(mainH * 0.6);
  const stashH = mainH - branchH;
  const filesH = Math.floor(mainH * 0.45);
  const commitH = mainH - filesH;

  const leftInnerW = leftW - 4;
  const centerInnerW = centerW - 4;
  const rightInnerW = rightW - 4;

  // Get list length for current panel
  const getListLength = useCallback(() => {
    switch (activePanel) {
      case 'files': return getFilesListLength(git.status, state.panels.files.section);
      case 'commits': return git.commits.length;
      case 'branches': return getBranchListLength(git.branches);
      case 'stash': return git.stashes.length;
      default: return 0;
    }
  }, [activePanel, git, state.panels.files.section]);

  // Get currently selected item
  const getSelectedItem = useCallback(() => {
    const cursor = state.panels[activePanel]?.cursor || 0;
    switch (activePanel) {
      case 'files': return getFileItem(git.status, state.panels.files.section, cursor);
      case 'commits': return git.commits[cursor] || null;
      case 'branches': {
        const all = [...(git.branches.local || []), ...(git.branches.remote || [])];
        return all[cursor] || null;
      }
      case 'stash': return git.stashes[cursor] || null;
      default: return null;
    }
  }, [activePanel, git, state.panels]);

  // Run a git action with status feedback
  const runGitAction = useCallback(async (label, fn) => {
    dispatch(setStatusMessage(`${label}...`));
    try {
      const result = await fn();
      if (result.exitCode !== 0) {
        dispatch(setStatusMessage(`Error: ${result.stderr.split('\n')[0] || 'unknown error'}`));
      } else {
        dispatch(setStatusMessage(label));
      }
      await refresh();
    } catch (err) {
      dispatch(setStatusMessage(`Error: ${err.message}`));
    }
  }, [dispatch, refresh]);

  // Auto-refresh diff when selected file changes
  useEffect(() => {
    if (git.selectedFile) {
      refreshDiff(git.selectedFile, git.selectedDiffStaged);
    }
  }, [git.selectedFile, git.selectedDiffStaged, refreshDiff]);

  // Keybindings
  useKeybindings({
    refresh,
    refreshDiff,
    exit,
    getListLength,
    getSelectedItem,
  });

  // Dirty flag
  const dirty = git.status && (
    (git.status.staged?.length || 0) +
    (git.status.unstaged?.length || 0) +
    (git.status.untracked?.length || 0)
  ) > 0;

  // Dialog overlay handler
  const handleDialogAction = useCallback(async (action) => {
    if (!dialog) return;
    if (action === 'confirm' && dialog.onConfirm) {
      await dialog.onConfirm();
    } else {
      dispatch(clearDialog());
    }
  }, [dialog, dispatch]);

  // Command palette handler
  const handleCommandSelect = useCallback(async (cmd) => {
    dispatch(closeCommandPalette());
    switch (cmd.id) {
      case 'stage-all': await runGitAction('stage all', () => stageAll(cwd)); break;
      case 'commit':
        dispatch(setDialog({
          type: 'input', title: 'Commit Message', message: 'Enter commit message:',
          onConfirm: async (msg) => { dispatch(clearDialog()); if (msg?.trim()) await runGitAction('commit', () => commit(cwd, msg)); },
        }));
        break;
      case 'commit-amend':
        dispatch(setDialog({
          type: 'confirm', title: 'Amend', message: 'Amend the last commit?',
          onConfirm: async () => { dispatch(clearDialog()); await runGitAction('amend', () => commitAmend(cwd)); },
        }));
        break;
      case 'push': await runGitAction('push', () => push(cwd)); break;
      case 'pull': await runGitAction('pull', () => pull(cwd)); break;
      case 'fetch': await runGitAction('fetch', () => fetch(cwd)); break;
      case 'stash-push': await runGitAction('stash', () => stashPush(cwd)); break;
      case 'stash-pop': await runGitAction('stash pop', () => stashPop(cwd)); break;
      case 'new-branch':
        dispatch(setDialog({
          type: 'input', title: 'New Branch', message: 'Branch name:',
          onConfirm: async (name) => { dispatch(clearDialog()); if (name?.trim()) await runGitAction(`branch ${name}`, () => createBranch(cwd, name)); },
        }));
        break;
      case 'discard': {
        const item = getSelectedItem();
        if (item) {
          dispatch(setDialog({
            type: 'confirm', title: 'Discard', message: `Discard changes to ${item.file}?`,
            onConfirm: async () => { dispatch(clearDialog()); await runGitAction('discard', () => discardFile(cwd, item.file)); },
          }));
        }
        break;
      }
      case 'undo': await runGitAction('undo', () => undoLastAction(cwd)); break;
      case 'refresh': await refresh(); break;
      case 'help':
        dispatch(setDialog({
          type: 'confirm', title: 'Keybindings',
          message: 'Tab:panels  Space:stage  a:all  c:commit  C:amend\nd:discard  p:push  P:pull  f:fetch\ns:stash  S:pop  b:branch  z:undo\nR:refresh  /:search  Ctrl+P:palette  q:quit',
        }));
        break;
    }
  }, [dispatch, cwd, runGitAction, refresh, getSelectedItem]);

  return (
    <Box flexDirection="column" width={cols} height={rows}>
      {/* Header */}
      <Header
        repoName={git.repoName}
        branch={git.status?.branch}
        ahead={git.status?.ahead || 0}
        behind={git.status?.behind || 0}
        dirty={dirty}
        loading={loading}
        cols={cols}
      />

      {/* Main panels */}
      <Box flexDirection="row" height={mainH}>
        {/* Left column: Branches + Stash */}
        <Box flexDirection="column" width={leftW}>
          <Panel title="BRANCHES" titleColor={C.cyan} focused={activePanel === 'branches'} width={leftW} height={branchH}>
            <BranchPanel
              branches={git.branches}
              cursor={state.panels.branches.cursor}
              focused={activePanel === 'branches'}
              innerW={leftInnerW}
            />
          </Panel>
          <Panel title="STASH" titleColor={C.amber} focused={activePanel === 'stash'} width={leftW} height={stashH}>
            <StashPanel
              stashes={git.stashes}
              cursor={state.panels.stash.cursor}
              focused={activePanel === 'stash'}
              innerW={leftInnerW}
            />
          </Panel>
        </Box>

        {/* Center column: Files + Commits */}
        <Box flexDirection="column" width={centerW}>
          <Panel title="FILES" titleColor={C.amber} focused={activePanel === 'files'} width={centerW} height={filesH}>
            <FilesPanel
              status={git.status}
              section={state.panels.files.section}
              cursor={state.panels.files.cursor}
              selectedFile={git.selectedFile}
              focused={activePanel === 'files'}
              innerW={centerInnerW}
            />
          </Panel>
          <Panel title="COMMITS" titleColor={C.cyan} focused={activePanel === 'commits'} width={centerW} height={commitH}>
            <CommitPanel
              commits={git.commits}
              cursor={state.panels.commits.cursor}
              focused={activePanel === 'commits'}
              innerW={centerInnerW}
              height={commitH}
            />
          </Panel>
        </Box>

        {/* Right column: Diff */}
        <Panel title="DIFF" titleColor={C.green} focused={false} width={rightW} height={mainH}>
          <DiffPanel
            diff={git.diff}
            selectedFile={git.selectedFile}
            innerW={rightInnerW}
            height={mainH}
          />
        </Panel>
      </Box>

      {/* Status bar */}
      <StatusBar
        activePanel={activePanel}
        statusMessage={statusMessage}
        cols={cols}
      />

      {/* Overlays */}
      {dialog && dialog.type === 'confirm' && (
        <Box position="absolute" marginLeft={Math.floor(cols / 2) - 20} marginTop={Math.floor(rows / 2) - 5}>
          <ConfirmDialog
            title={dialog.title}
            message={dialog.message}
            onConfirm={() => handleDialogAction('confirm')}
            onCancel={() => dispatch(clearDialog())}
          />
        </Box>
      )}

      {dialog && dialog.type === 'input' && (
        <Box position="absolute" marginLeft={Math.floor(cols / 2) - 20} marginTop={Math.floor(rows / 2) - 4}>
          <InputDialog
            title={dialog.title}
            message={dialog.message}
            initialValue={dialog.value}
            onConfirm={(val) => dialog.onConfirm?.(val)}
            onCancel={() => dispatch(clearDialog())}
          />
        </Box>
      )}

      {commandPalette.open && (
        <Box position="absolute" marginLeft={Math.floor(cols / 2) - 25} marginTop={3}>
          <CommandPalette
            query={commandPalette.query}
            onSelect={handleCommandSelect}
            onClose={() => dispatch(closeCommandPalette())}
            onQueryChange={(q) => dispatch(updateCommandQuery(q))}
          />
        </Box>
      )}

      {search.active && (
        <Box position="absolute" marginLeft={0} marginTop={rows - 2}>
          <SearchOverlay
            onSearch={(q) => dispatch(setSearch({ ...search, query: q, active: false }))}
            onClose={() => dispatch(clearSearch())}
          />
        </Box>
      )}
    </Box>
  );
}

export default function App() {
  return (
    <AppProvider>
      <GitApp />
    </AppProvider>
  );
}
