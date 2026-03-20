import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';

export function Header({ repoName, branch, ahead, behind, dirty, loading, cols, isSubmodule }) {
  const innerW = Math.max(1, cols - 2);
  const branchStr = branch || 'detached';
  const dirtyStr = dirty ? ' *' : '';
  const syncStr = (ahead > 0 ? ` \u2191${ahead}` : '') + (behind > 0 ? ` \u2193${behind}` : '');

  const leftContent = `  gitN\u00D3YS  \u2502  ${repoName || '...'}  \u2502  ${branchStr}${dirtyStr}${syncStr}  \u2502 `;
  const rightStr = loading ? '\u25CB LOADING ' : '\u25CF LIVE ';
  const pad = Math.max(0, innerW - leftContent.length - rightStr.length);

  return (
    <Box flexDirection="column" width={cols}>
      <Text wrap="truncate" color={C.border}>{'\u2554' + '\u2550'.repeat(innerW) + '\u2557'}</Text>
      <Text wrap="truncate">
        <Text color={C.border}>{'\u2551'} </Text>
        <Text bold color={C.green}>gitN{'\u00D3'}YS</Text>
        <Text color={C.border}> {'\u2502'} </Text>
        <Text bold color={C.cyan}>{repoName || '...'}</Text>
        {isSubmodule && <Text color={C.amber}> [submodule]</Text>}
        <Text color={C.border}> {'\u2502'} </Text>
        <Text bold color={C.amber}>{branchStr}</Text>
        {dirty && <Text color={C.amber}> *</Text>}
        {ahead > 0 && <Text color={C.green}> {'\u2191'}{ahead}</Text>}
        {behind > 0 && <Text color={C.red}> {'\u2193'}{behind}</Text>}
        <Text color={C.border}> {'\u2502'} </Text>
        <Text>{' '.repeat(pad)}</Text>
        <Text color={loading ? C.amber : C.green}>{loading ? '\u25CB' : '\u25CF'}</Text>
        <Text bold color={loading ? C.amber : C.green}> {loading ? 'LOADING' : 'LIVE'} </Text>
        <Text color={C.border}>{'\u2551'}</Text>
      </Text>
      <Text wrap="truncate" color={C.border}>{'\u255A' + '\u2550'.repeat(innerW) + '\u255D'}</Text>
    </Box>
  );
}
