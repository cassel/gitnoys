import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';

export function StashPanel({ stashes, cursor, focused, innerW }) {
  return (
    <Box flexDirection="column">
      <Text bold color={C.dim}>STASH LIST</Text>
      <Text wrap="truncate" color={C.border}>{'\u2500'.repeat(Math.max(1, innerW - 2))}</Text>
      {stashes.map((s, i) => {
        const isActive = focused && i === cursor;
        const marker = isActive ? '\u25B8' : ' ';
        return (
          <Text key={s.ref} wrap="truncate" backgroundColor={isActive ? C.bgSelect : undefined}>
            <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
            <Text color={C.amber}>{s.ref}</Text>
            <Text color={C.text}> {trunc(s.message, Math.max(5, innerW - s.ref.length - 4))}</Text>
          </Text>
        );
      })}
      {stashes.length === 0 && <Text color={C.dim}> No stashes</Text>}
      {stashes.length > 0 && (
        <Box marginTop={1}>
          <Text color={C.dim}>s:push  S:pop  Enter:apply</Text>
        </Box>
      )}
    </Box>
  );
}
