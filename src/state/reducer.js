export const initialState = {
  mode: 'normal',
  activePanel: 'files',
  panels: {
    files: { cursor: 0, scroll: 0, section: 'unstaged' },
    commits: { cursor: 0, scroll: 0 },
    branches: { cursor: 0, scroll: 0 },
    stash: { cursor: 0, scroll: 0 },
    diff: { scroll: 0 },
  },
  search: { query: '', results: [], active: false },
  dialog: null,
  commandPalette: { open: false, query: '' },
  statusMessage: '',
  loading: false,
  git: {
    cwd: process.cwd(),
    cwdStack: [],
    repoName: '',
    status: null,
    commits: [],
    branches: { local: [], remote: [] },
    stashes: [],
    diff: [],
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
      const panelKey = action.panel || state.activePanel;
      const panel = state.panels[panelKey];
      if (!panel) return state;
      return {
        ...state,
        panels: {
          ...state.panels,
          [panelKey]: { ...panel, cursor: Math.max(0, action.value) },
        },
      };
    }

    case 'SET_FILE_SECTION': {
      const fp = state.panels.files;
      return {
        ...state,
        panels: {
          ...state.panels,
          files: { ...fp, section: action.section, cursor: 0 },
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

    case 'SCROLL_DIFF': {
      const dp = state.panels.diff;
      const newScroll = Math.max(0, dp.scroll + action.delta);
      return {
        ...state,
        panels: { ...state.panels, diff: { ...dp, scroll: newScroll } },
      };
    }

    case 'SET_DIFF_SCROLL': {
      return {
        ...state,
        panels: { ...state.panels, diff: { ...state.panels.diff, scroll: action.value } },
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
      return {
        ...state,
        git: { ...state.git, selectedFile: action.file, selectedDiffStaged: action.staged || false },
        panels: { ...state.panels, diff: { scroll: 0 } },
      };

    case 'SET_STATUS_MESSAGE':
      return { ...state, statusMessage: action.message };

    case 'SET_LOADING':
      return { ...state, loading: action.loading };

    case 'NAVIGATE_SUBMODULE':
      return {
        ...state,
        git: {
          ...state.git,
          cwd: action.cwd,
          cwdStack: [...state.git.cwdStack, state.git.cwd],
          selectedFile: null,
          diff: [],
        },
        panels: { ...initialState.panels },
      };

    case 'NAVIGATE_BACK': {
      const stack = state.git.cwdStack;
      if (stack.length === 0) return state;
      return {
        ...state,
        git: {
          ...state.git,
          cwd: stack[stack.length - 1],
          cwdStack: stack.slice(0, -1),
          selectedFile: null,
          diff: [],
        },
        panels: { ...initialState.panels },
      };
    }

    default:
      return state;
  }
}
