import React from 'react';
import { Text } from 'ink';
import { C } from '../theme.js';

const HINTS = {
  files: 'Space:stage/unstage  Enter:view diff  a:stage all  c:commit  d:discard',
  commits: 'Enter:view  z:undo',
  branches: 'Enter:checkout  b:new branch',
  stash: 's:stash  S:pop',
};

export function StatusBar({ activePanel, statusMessage, cols }) {
  const hint = HINTS[activePanel] || '';
  const right = ` ${activePanel.toUpperCase()} `;
  const msg = statusMessage || hint;
  const pad = Math.max(0, cols - msg.length - right.length - 20);

  return (
    <Text wrap="truncate">
      <Text color={C.dim}> Tab:</Text>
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
