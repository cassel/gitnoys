import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const THEMES = {
  neon: {
    name: 'Neon',
    green: '#00ff88', cyan: '#00d4ff', amber: '#ffaa00', red: '#ff4444',
    magenta: '#ff44ff', purple: '#aa44ff', blue: '#4488ff', orange: '#ff8844',
    text: '#c5d1de', dim: '#4a5568', bright: '#e2e8f0',
    border: '#1e2d3d', borderFocus: '#3a6a9b', bg: '#0a0e14', bgSelect: '#1a2332',
    graph: ['#00ff88', '#00d4ff', '#ffaa00', '#ff44ff', '#ff8844', '#aa44ff', '#4488ff', '#ff4444'],
  },
  dracula: {
    name: 'Dracula',
    green: '#50fa7b', cyan: '#8be9fd', amber: '#f1fa8c', red: '#ff5555',
    magenta: '#ff79c6', purple: '#bd93f9', blue: '#6272a4', orange: '#ffb86c',
    text: '#f8f8f2', dim: '#6272a4', bright: '#f8f8f2',
    border: '#44475a', borderFocus: '#bd93f9', bg: '#282a36', bgSelect: '#44475a',
    graph: ['#50fa7b', '#8be9fd', '#f1fa8c', '#ff79c6', '#ffb86c', '#bd93f9', '#ff5555', '#6272a4'],
  },
  monokai: {
    name: 'Monokai',
    green: '#a6e22e', cyan: '#66d9ef', amber: '#e6db74', red: '#f92672',
    magenta: '#fd5ff0', purple: '#ae81ff', blue: '#66d9ef', orange: '#fd971f',
    text: '#f8f8f2', dim: '#75715e', bright: '#f8f8f2',
    border: '#49483e', borderFocus: '#a6e22e', bg: '#272822', bgSelect: '#49483e',
    graph: ['#a6e22e', '#66d9ef', '#e6db74', '#f92672', '#fd971f', '#ae81ff', '#fd5ff0', '#75715e'],
  },
  'solarized-dark': {
    name: 'Solarized Dark',
    green: '#859900', cyan: '#2aa198', amber: '#b58900', red: '#dc322f',
    magenta: '#d33682', purple: '#6c71c4', blue: '#268bd2', orange: '#cb4b16',
    text: '#839496', dim: '#586e75', bright: '#fdf6e3',
    border: '#073642', borderFocus: '#268bd2', bg: '#002b36', bgSelect: '#073642',
    graph: ['#859900', '#2aa198', '#b58900', '#d33682', '#cb4b16', '#6c71c4', '#268bd2', '#dc322f'],
  },
  'solarized-light': {
    name: 'Solarized Light',
    green: '#859900', cyan: '#2aa198', amber: '#b58900', red: '#dc322f',
    magenta: '#d33682', purple: '#6c71c4', blue: '#268bd2', orange: '#cb4b16',
    text: '#657b83', dim: '#93a1a1', bright: '#002b36',
    border: '#eee8d5', borderFocus: '#268bd2', bg: '#fdf6e3', bgSelect: '#eee8d5',
    graph: ['#859900', '#2aa198', '#b58900', '#d33682', '#cb4b16', '#6c71c4', '#268bd2', '#dc322f'],
  },
  nord: {
    name: 'Nord',
    green: '#a3be8c', cyan: '#88c0d0', amber: '#ebcb8b', red: '#bf616a',
    magenta: '#b48ead', purple: '#b48ead', blue: '#81a1c1', orange: '#d08770',
    text: '#d8dee9', dim: '#4c566a', bright: '#eceff4',
    border: '#3b4252', borderFocus: '#88c0d0', bg: '#2e3440', bgSelect: '#3b4252',
    graph: ['#a3be8c', '#88c0d0', '#ebcb8b', '#b48ead', '#d08770', '#81a1c1', '#bf616a', '#5e81ac'],
  },
  'gruvbox-dark': {
    name: 'Gruvbox Dark',
    green: '#b8bb26', cyan: '#8ec07c', amber: '#fabd2f', red: '#fb4934',
    magenta: '#d3869b', purple: '#d3869b', blue: '#83a598', orange: '#fe8019',
    text: '#ebdbb2', dim: '#665c54', bright: '#fbf1c7',
    border: '#3c3836', borderFocus: '#fabd2f', bg: '#282828', bgSelect: '#3c3836',
    graph: ['#b8bb26', '#8ec07c', '#fabd2f', '#d3869b', '#fe8019', '#83a598', '#fb4934', '#665c54'],
  },
  'gruvbox-light': {
    name: 'Gruvbox Light',
    green: '#79740e', cyan: '#427b58', amber: '#b57614', red: '#9d0006',
    magenta: '#8f3f71', purple: '#8f3f71', blue: '#076678', orange: '#af3a03',
    text: '#3c3836', dim: '#928374', bright: '#282828',
    border: '#d5c4a1', borderFocus: '#b57614', bg: '#fbf1c7', bgSelect: '#ebdbb2',
    graph: ['#79740e', '#427b58', '#b57614', '#8f3f71', '#af3a03', '#076678', '#9d0006', '#928374'],
  },
  'tokyo-night': {
    name: 'Tokyo Night',
    green: '#9ece6a', cyan: '#7dcfff', amber: '#e0af68', red: '#f7768e',
    magenta: '#bb9af7', purple: '#bb9af7', blue: '#7aa2f7', orange: '#ff9e64',
    text: '#a9b1d6', dim: '#565f89', bright: '#c0caf5',
    border: '#292e42', borderFocus: '#7aa2f7', bg: '#1a1b26', bgSelect: '#292e42',
    graph: ['#9ece6a', '#7dcfff', '#e0af68', '#bb9af7', '#ff9e64', '#7aa2f7', '#f7768e', '#565f89'],
  },
  catppuccin: {
    name: 'Catppuccin Mocha',
    green: '#a6e3a1', cyan: '#89dceb', amber: '#f9e2af', red: '#f38ba8',
    magenta: '#f5c2e7', purple: '#cba6f7', blue: '#89b4fa', orange: '#fab387',
    text: '#cdd6f4', dim: '#585b70', bright: '#f5e0dc',
    border: '#313244', borderFocus: '#cba6f7', bg: '#1e1e2e', bgSelect: '#313244',
    graph: ['#a6e3a1', '#89dceb', '#f9e2af', '#f5c2e7', '#fab387', '#89b4fa', '#f38ba8', '#cba6f7'],
  },
  'one-dark': {
    name: 'One Dark',
    green: '#98c379', cyan: '#56b6c2', amber: '#e5c07b', red: '#e06c75',
    magenta: '#c678dd', purple: '#c678dd', blue: '#61afef', orange: '#d19a66',
    text: '#abb2bf', dim: '#5c6370', bright: '#ffffff',
    border: '#3e4452', borderFocus: '#61afef', bg: '#282c34', bgSelect: '#3e4452',
    graph: ['#98c379', '#56b6c2', '#e5c07b', '#c678dd', '#d19a66', '#61afef', '#e06c75', '#5c6370'],
  },
  cyberpunk: {
    name: 'Cyberpunk',
    green: '#05ffa1', cyan: '#01c8ef', amber: '#ffe700', red: '#ff003c',
    magenta: '#ff00ff', purple: '#9d00ff', blue: '#00b8ff', orange: '#ff6600',
    text: '#e0e0e0', dim: '#555577', bright: '#ffffff',
    border: '#2a1a4e', borderFocus: '#ff00ff', bg: '#0d0221', bgSelect: '#2a1a4e',
    graph: ['#05ffa1', '#01c8ef', '#ffe700', '#ff00ff', '#ff6600', '#9d00ff', '#00b8ff', '#ff003c'],
  },
  matrix: {
    name: 'Matrix',
    green: '#00ff41', cyan: '#00cc33', amber: '#33ff33', red: '#ff0000',
    magenta: '#00ff41', purple: '#00cc33', blue: '#009933', orange: '#66ff66',
    text: '#00ff41', dim: '#005500', bright: '#00ff41',
    border: '#003300', borderFocus: '#00ff41', bg: '#000000', bgSelect: '#002200',
    graph: ['#00ff41', '#33ff33', '#00cc33', '#66ff66', '#009933', '#00ff41', '#005500', '#33ff00'],
  },
  synthwave: {
    name: 'Synthwave',
    green: '#72f1b8', cyan: '#36f9f6', amber: '#fede5d', red: '#fe4450',
    magenta: '#ff7edb', purple: '#b362ff', blue: '#03edf9', orange: '#f97e72',
    text: '#e0def4', dim: '#5a507e', bright: '#ffffff',
    border: '#34294f', borderFocus: '#ff7edb', bg: '#241b2f', bgSelect: '#34294f',
    graph: ['#72f1b8', '#36f9f6', '#fede5d', '#ff7edb', '#f97e72', '#b362ff', '#03edf9', '#fe4450'],
  },
  ocean: {
    name: 'Ocean',
    green: '#99c794', cyan: '#5fb3b3', amber: '#fac863', red: '#ec5f67',
    magenta: '#c594c5', purple: '#c594c5', blue: '#6699cc', orange: '#f99157',
    text: '#c0c5ce', dim: '#65737e', bright: '#d8dee9',
    border: '#343d46', borderFocus: '#6699cc', bg: '#1b2b34', bgSelect: '#343d46',
    graph: ['#99c794', '#5fb3b3', '#fac863', '#c594c5', '#f99157', '#6699cc', '#ec5f67', '#65737e'],
  },
};

const THEME_LIST = Object.keys(THEMES);
const CONFIG_DIR = join(homedir(), '.config', 'gitnoys');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

function loadConfig() {
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveConfig(config) {
  try {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  } catch {}
}

let currentThemeName = loadConfig().theme || 'neon';
if (!THEMES[currentThemeName]) currentThemeName = 'neon';

// Mutable reference that all components import
export let C = { ...THEMES[currentThemeName] };

export function getThemeName() {
  return currentThemeName;
}

export function getThemeList() {
  return THEME_LIST.map(id => ({ id, name: THEMES[id].name }));
}

export function setTheme(id) {
  if (!THEMES[id]) return;
  currentThemeName = id;
  Object.assign(C, THEMES[id]);
  saveConfig({ ...loadConfig(), theme: id });
}

export function cycleTheme(direction = 1) {
  const idx = THEME_LIST.indexOf(currentThemeName);
  const next = THEME_LIST[(idx + direction + THEME_LIST.length) % THEME_LIST.length];
  setTheme(next);
  return THEMES[next].name;
}

export function getGraphColor(columnIndex) {
  const colors = C.graph || [C.green, C.cyan, C.amber, C.magenta, C.red, C.purple, C.blue, C.orange];
  return colors[columnIndex % colors.length];
}
