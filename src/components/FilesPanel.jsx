import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';

const STATUS_CONFIG = {
  M: { color: C.amber, prefix: '~', label: 'modified' },
  A: { color: C.green, prefix: '+', label: 'added' },
  D: { color: C.red, prefix: '-', label: 'deleted' },
  R: { color: C.cyan, prefix: '\u2192', label: 'renamed' },
  C: { color: C.cyan, prefix: '=', label: 'copied' },
  U: { color: C.red, prefix: '!', label: 'conflict' },
  '?': { color: C.dim, prefix: '?', label: 'untracked' },
};

const SECTION_KEYS = {
  staged: 'i',
  unstaged: 'u',
  untracked: 'n',
};

export function FilesPanel({ status, section, cursor, selectedFile, focused, innerW, height }) {
  if (!status) return <Text color={C.dim}>Loading...</Text>;

  const { staged, unstaged, untracked } = status;
  const sections = [
    { key: 'unstaged', label: 'UNSTAGED', items: unstaged, color: C.amber },
    { key: 'staged', label: 'STAGED', items: staged, color: C.green },
    { key: 'untracked', label: 'UNTRACKED', items: untracked, color: C.dim },
  ];

  const activeSection = sections.find(s => s.key === section) || sections[0];
  const fileW = Math.max(10, innerW - 12);
  const maxVisible = Math.max(1, (height || 20) - 6);
  const items = activeSection.items || [];

  // Scroll window
  const scrollStart = Math.max(0, Math.min(cursor - Math.floor(maxVisible / 2), items.length - maxVisible));
  const visibleItems = items.slice(scrollStart, scrollStart + maxVisible);

  return (
    <Box flexDirection="column">
      {/* Section tabs with shortcut keys */}
      <Text wrap="truncate">
        {sections.map((s, i) => {
          const isActive = s.key === section;
          const count = s.items?.length || 0;
          const hotkey = SECTION_KEYS[s.key];
          return (
            <React.Fragment key={s.key}>
              {i > 0 && <Text color={C.border}> {'\u2502'} </Text>}
              <Text color={isActive ? C.bright : C.dim}>{hotkey}:</Text>
              <Text bold={isActive} color={isActive ? s.color : C.dim}>
                {s.label}({count})
              </Text>
            </React.Fragment>
          );
        })}
      </Text>
      <Text wrap="truncate" color={C.border}>{'\u2500'.repeat(Math.max(1, innerW - 2))}</Text>

      {/* File list */}
      {visibleItems.map((f, vi) => {
        const i = vi + scrollStart;
        const cfg = STATUS_CONFIG[f.status] || STATUS_CONFIG['?'];
        const isActive = focused && i === cursor;
        const isSel = selectedFile === f.file;
        const marker = isActive ? '\u25B8' : ' ';

        return (
          <Text key={f.file} wrap="truncate" backgroundColor={isSel ? C.bgSelect : isActive ? C.bgSelect : undefined}>
            <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
            <Text color={cfg.color}>{cfg.prefix} </Text>
            <Text color={C.text}>{trunc(f.file, fileW)}</Text>
            {f.isSubmodule && <Text color={C.cyan}> [sub]</Text>}
          </Text>
        );
      })}
      {items.length === 0 && (
        <Text color={C.dim}> No {activeSection.label.toLowerCase()} files</Text>
      )}
      {items.length > maxVisible && (
        <Text color={C.dim}> [{scrollStart + 1}-{Math.min(scrollStart + maxVisible, items.length)} of {items.length}]</Text>
      )}
    </Box>
  );
}

export function getFilesListLength(status, section) {
  if (!status) return 0;
  const map = { staged: status.staged, unstaged: status.unstaged, untracked: status.untracked };
  return map[section]?.length || 0;
}

export function getFileItem(status, section, cursor) {
  if (!status) return null;
  const map = { staged: status.staged, unstaged: status.unstaged, untracked: status.untracked };
  return map[section]?.[cursor] || null;
}
