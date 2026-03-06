// Action creators for the reducer

export const setActivePanel = (panel) => ({ type: 'SET_ACTIVE_PANEL', panel });
export const cyclePanel = (direction = 1) => ({ type: 'CYCLE_PANEL', direction });
export const moveCursor = (delta, max) => ({ type: 'MOVE_CURSOR', delta, max });
export const setCursor = (value) => ({ type: 'SET_CURSOR', value });
export const cycleFileSection = () => ({ type: 'CYCLE_FILE_SECTION' });
export const setMode = (mode) => ({ type: 'SET_MODE', mode });

export const setDialog = (dialog) => ({ type: 'SET_DIALOG', dialog });
export const clearDialog = () => ({ type: 'SET_DIALOG', dialog: null });

export const openCommandPalette = () => ({ type: 'SET_COMMAND_PALETTE', open: true });
export const closeCommandPalette = () => ({ type: 'SET_COMMAND_PALETTE', open: false });
export const updateCommandQuery = (query) => ({ type: 'UPDATE_COMMAND_QUERY', query });

export const setSearch = (search) => ({ type: 'SET_SEARCH', search });
export const clearSearch = () => ({ type: 'SET_SEARCH', search: { query: '', results: [], active: false } });

export const setGitData = (data) => ({ type: 'SET_GIT_DATA', data });
export const setSelectedFile = (file, staged = false) => ({ type: 'SET_SELECTED_FILE', file, staged });
export const setStatusMessage = (message) => ({ type: 'SET_STATUS_MESSAGE', message });
export const setLoading = (loading) => ({ type: 'SET_LOADING', loading });
