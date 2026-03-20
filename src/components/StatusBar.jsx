import React from 'react';
import { Text } from 'ink';
import { C } from '../theme.js';

const HINTS = {
  files: 'Space:stage  u/i/n:sections  j/k:\u2195  PgUp/Dn:jump  Enter:diff  a:all  c:commit  d:discard',
  commits: 'j/k:\u2195  PgUp/Dn:jump  g/G:top/end  z:undo',
  branches: 'j/k:\u2195  Enter:checkout  b:new branch',
  stash: 'j/k:\u2195  s:stash  S:pop',
};

export function StatusBar({ activePanel, statusMessage, cols }) {
  const hint = HINTS[activePanel] || '';
  const right = ` ${activePanel.toUpperCase()} `;
  const msg = statusMessage || hint;
  const pad = Math.max(0, cols - msg.length - right.length - 22);

  return (
    <Text wrap="truncate">
      <Text color={C.dim}> 1-4:</Text>
      <Text color={C.amber}>panels</Text>
      <Text color={C.border}> {'\u2502'} </Text>
      <Text color={C.dim}>{msg}</Text>
      <Text>{' '.repeat(pad)}</Text>
      <Text color={C.border}>{'\u2502'} </Text>
      <Text color={C.dim}>?:help  q:quit</Text>
      <Text color={C.border}> {'\u2502'} </Text>
      <Text bold color={C.cyan}>{right}</Text>
    </Text>
  );
}
