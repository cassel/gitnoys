export const initialState = {
  mode: 'normal',          // normal | input | search | confirm | command
  activePanel: 'files',    // files | commits | branches | stash
  panels: {
    files: { cursor: 0, scroll: 0, section: 'unstaged' }, // section: staged | unstaged | untracked
    commits: { cursor: 0, scroll: 0 },
    branches: { cursor: 0, scroll: 0 },
    stash: { cursor: 0, scroll: 0 },
  },
  search: { query: '', results: [], active: false },
  dialog: null,            // { type: 'confirm'|'input', title, message, value, onConfirm, onCancel }
  commandPalette: { open: false, query: '' },
  statusMessage: '',       // Status bar message
  loading: false,
  git: {
    cwd: process.cwd(),
    repoName: '',
    status: null,          // from getStatus()
    commits: [],           // from getLog()
    branches: { local: [], remote: [] },
    stashes: [],
    diff: [],              // current diff files
    selectedFile: null,
    selectedDiffStaged: false,
  },
};

export function reducer(state, action) {
  switch (action.type) {
    case 'SET_ACTIVE_PANEL':
      return { ...state, activePanel: action.panel };

    case 'CYCLE_PANEL': {
      const panels = ['branches', 'files', 'commits', 'stash'];
      const idx = panels.indexOf(state.activePanel);
      const dir = action.direction || 1;
      const next = panels[(idx + dir + panels.length) % panels.length];
      return { ...state, activePanel: next };
    }

    case 'MOVE_CURSOR': {
      const panel = state.panels[state.activePanel];
      if (!panel) return state;
      const newCursor = Math.max(0, Math.min(action.max - 1, panel.cursor + action.delta));
      return {
        ...state,
        panels: {
          ...state.panels,
          [state.activePanel]: { ...panel, cursor: newCursor },
        },
      };
    }

    case 'SET_CURSOR': {
      const panel = state.panels[state.activePanel];
      if (!panel) return state;
      return {
        ...state,
        panels: {
          ...state.panels,
          [state.activePanel]: { ...panel, cursor: action.value },
        },
      };
    }

    case 'CYCLE_FILE_SECTION': {
      const sections = ['unstaged', 'staged', 'untracked'];
      const fp = state.panels.files;
      const idx = sections.indexOf(fp.section);
      const next = sections[(idx + 1) % sections.length];
      return {
        ...state,
        panels: {
          ...state.panels,
          files: { ...fp, section: next, cursor: 0 },
        },
      };
    }

    case 'SET_MODE':
      return { ...state, mode: action.mode };

    case 'SET_DIALOG':
      return { ...state, dialog: action.dialog, mode: action.dialog ? 'input' : 'normal' };

    case 'SET_COMMAND_PALETTE':
      return {
        ...state,
        commandPalette: { open: action.open, query: action.query || '' },
        mode: action.open ? 'command' : 'normal',
      };

    case 'UPDATE_COMMAND_QUERY':
      return { ...state, commandPalette: { ...state.commandPalette, query: action.query } };

    case 'SET_SEARCH':
      return { ...state, search: { ...state.search, ...action.search }, mode: action.search.active ? 'search' : 'normal' };

    case 'SET_GIT_DATA':
      return { ...state, git: { ...state.git, ...action.data } };

    case 'SET_SELECTED_FILE':
      return { ...state, git: { ...state.git, selectedFile: action.file, selectedDiffStaged: action.staged || false } };

    case 'SET_STATUS_MESSAGE':
      return { ...state, statusMessage: action.message };

    case 'SET_LOADING':
      return { ...state, loading: action.loading };

    default:
      return state;
  }
}
