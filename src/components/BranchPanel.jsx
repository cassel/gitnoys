import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';

export function BranchPanel({ branches, cursor, focused, innerW, height }) {
  const { local, remote } = branches;
  const maxName = Math.max(6, innerW - 6);
  const sepW = Math.max(1, innerW - 2);

  // Build flat list of renderable rows
  const rows = [];
  let itemIndex = 0;

  rows.push({ type: 'header', label: 'LOCAL' });
  for (const item of local) {
    rows.push({ type: 'item', item, idx: itemIndex++ });
  }
  if (remote.length > 0) {
    rows.push({ type: 'sep' });
    rows.push({ type: 'header', label: 'REMOTE' });
    for (const item of remote) {
      rows.push({ type: 'item', item, idx: itemIndex++ });
    }
  }

  // Find which row the cursor is on
  const cursorRowIdx = rows.findIndex(r => r.type === 'item' && r.idx === cursor);

  // Scroll so cursor is visible
  const maxVisible = Math.max(1, (height || 20) - 4); // account for panel borders
  let scrollStart = 0;
  if (cursorRowIdx >= 0) {
    if (cursorRowIdx >= scrollStart + maxVisible) {
      scrollStart = cursorRowIdx - maxVisible + 1;
    }
    if (cursorRowIdx < scrollStart) {
      scrollStart = cursorRowIdx;
    }
    // Center-ish
    scrollStart = Math.max(0, Math.min(cursorRowIdx - Math.floor(maxVisible / 2), rows.length - maxVisible));
  }

  const visibleRows = rows.slice(scrollStart, scrollStart + maxVisible);

  return (
    <Box flexDirection="column">
      {visibleRows.map((row, vi) => {
        if (row.type === 'header') {
          return <Text key={`h-${row.label}`} bold color={C.dim}>{row.label}</Text>;
        }
        if (row.type === 'sep') {
          return <Text key="sep" wrap="truncate" color={C.border}>{'\u2500'.repeat(sepW)}</Text>;
        }

        const { item, idx } = row;
        const isActive = focused && idx === cursor;
        const marker = isActive ? '\u25B8' : ' ';
        const isRemote = !local.includes(item);

        if (isRemote) {
          return (
            <Text key={item.name} wrap="truncate" backgroundColor={isActive ? C.bgSelect : undefined}>
              <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
              <Text color={C.dim}>{trunc(item.name, maxName)}</Text>
            </Text>
          );
        }

        const nameColor = item.isCurrent ? C.amber : C.green;
        const head = item.isCurrent ? ' \u2190HEAD' : '';

        return (
          <Text key={item.name} wrap="truncate" backgroundColor={isActive ? C.bgSelect : undefined}>
            <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
            <Text bold={item.isCurrent} color={nameColor}>{trunc(item.name, maxName)}</Text>
            {head && <Text color={C.amber}>{head}</Text>}
            {item.ahead > 0 && <Text color={C.green}> {'\u2191'}{item.ahead}</Text>}
            {item.behind > 0 && <Text color={C.red}> {'\u2193'}{item.behind}</Text>}
          </Text>
        );
      })}
      {rows.length === 0 && <Text color={C.dim}>No branches</Text>}
      {rows.length > maxVisible && (
        <Text color={C.dim}> [{cursor + 1}/{itemIndex}]</Text>
      )}
    </Box>
  );
}

export function getBranchListLength(branches) {
  return (branches.local?.length || 0) + (branches.remote?.length || 0);
}
