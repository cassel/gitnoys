import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';

export function BranchPanel({ branches, cursor, focused, innerW }) {
  const { local, remote } = branches;
  const maxName = Math.max(6, innerW - 18);
  const sepW = Math.max(1, innerW - 2);
  const allItems = [...local, ...remote];

  let realIndex = 0;

  return (
    <Box flexDirection="column">
      <Text bold color={C.dim}>LOCAL</Text>
      {local.map((item) => {
        const idx = realIndex++;
        const isActive = focused && idx === cursor;
        const marker = isActive ? '\u25B8' : ' ';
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
      {remote.length > 0 && (
        <>
          <Text wrap="truncate" color={C.border}>{'\u2500'.repeat(sepW)}</Text>
          <Text bold color={C.dim}>REMOTE</Text>
          {remote.map((item) => {
            const idx = realIndex++;
            const isActive = focused && idx === cursor;
            const marker = isActive ? '\u25B8' : ' ';

            return (
              <Text key={item.name} wrap="truncate" backgroundColor={isActive ? C.bgSelect : undefined}>
                <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
                <Text color={C.dim}>{trunc(item.name, maxName)}</Text>
              </Text>
            );
          })}
        </>
      )}
      {allItems.length === 0 && <Text color={C.dim}>No branches</Text>}
    </Box>
  );
}

export function getBranchListLength(branches) {
  return (branches.local?.length || 0) + (branches.remote?.length || 0);
}
