import React, { useState, useMemo } from 'react';
import { Box, Text, useInput } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';

const COMMANDS = [
  { id: 'stage-all', label: 'Stage All Files', key: 'a', category: 'staging' },
  { id: 'commit', label: 'Commit', key: 'c', category: 'commit' },
  { id: 'commit-amend', label: 'Commit Amend', key: 'C', category: 'commit' },
  { id: 'push', label: 'Push', key: 'p', category: 'remote' },
  { id: 'pull', label: 'Pull', key: 'P', category: 'remote' },
  { id: 'fetch', label: 'Fetch', key: 'f', category: 'remote' },
  { id: 'stash-push', label: 'Stash Push', key: 's', category: 'stash' },
  { id: 'stash-pop', label: 'Stash Pop', key: 'S', category: 'stash' },
  { id: 'new-branch', label: 'New Branch', key: 'b', category: 'branch' },
  { id: 'discard', label: 'Discard Changes', key: 'd', category: 'staging' },
  { id: 'undo', label: 'Undo Last Action', key: 'z', category: 'undo' },
  { id: 'refresh', label: 'Refresh', key: 'R', category: 'general' },
  { id: 'search', label: 'Search', key: '/', category: 'general' },
  { id: 'theme', label: 'Change Theme', key: 't', category: 'general' },
  { id: 'help', label: 'Help', key: '?', category: 'general' },
];

export function CommandPalette({ query, cursor: initialCursor, onSelect, onClose, onQueryChange }) {
  const [cursor, setCursor] = useState(initialCursor || 0);

  const filtered = useMemo(() => {
    if (!query) return COMMANDS;
    const q = query.toLowerCase();
    return COMMANDS.filter(cmd =>
      cmd.label.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q) ||
      cmd.id.includes(q)
    );
  }, [query]);

  useInput((input, key) => {
    if (key.escape) {
      onClose?.();
      return;
    }
    if (key.return) {
      const selected = filtered[cursor];
      if (selected) onSelect?.(selected);
      return;
    }
    if (key.upArrow) {
      setCursor(c => Math.max(0, c - 1));
      return;
    }
    if (key.downArrow) {
      setCursor(c => Math.min(filtered.length - 1, c + 1));
      return;
    }
    if (key.backspace || key.delete) {
      onQueryChange?.((query || '').slice(0, -1));
      setCursor(0);
      return;
    }
    if (input && !key.ctrl && !key.meta) {
      onQueryChange?.((query || '') + input);
      setCursor(0);
    }
  });

  return (
    <Box
      flexDirection="column"
      borderStyle="double"
      borderColor={C.cyan}
      paddingX={2}
      paddingY={1}
      width={50}
    >
      <Text bold color={C.cyan}>Command Palette</Text>
      <Text>
        <Text color={C.green}>{'\u25B8'} </Text>
        <Text color={C.bright}>{query || ''}</Text>
        <Text color={C.amber}>{'\u2588'}</Text>
      </Text>
      <Text color={C.border}>{'\u2500'.repeat(46)}</Text>
      {filtered.slice(0, 12).map((cmd, i) => {
        const isActive = i === cursor;
        return (
          <Text key={cmd.id} wrap="truncate" backgroundColor={isActive ? C.bgSelect : undefined}>
            <Text color={isActive ? C.bright : C.dim}>{isActive ? '\u25B8' : ' '} </Text>
            <Text color={C.text}>{trunc(cmd.label, 30)}</Text>
            <Text color={C.dim}> [{cmd.key}]</Text>
          </Text>
        );
      })}
      {filtered.length === 0 && <Text color={C.dim}> No matching commands</Text>}
    </Box>
  );
}
