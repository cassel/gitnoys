import React from 'react';
import { Box, Text, useInput } from 'ink';
import { C } from '../theme.js';

function padLine(str, width) {
  const len = str.length;
  return str + ' '.repeat(Math.max(0, width - len));
}

export function ConfirmDialog({ title, message, onConfirm, onCancel, width: propWidth }) {
  useInput((input, key) => {
    if (input === 'y' || input === 'Y' || key.return) {
      onConfirm?.();
    } else if (input === 'n' || input === 'N' || key.escape) {
      onCancel?.();
    }
  });

  const lines = (message || '').split('\n');
  const w = propWidth || Math.max(40, ...lines.map(l => l.length + 6), (title || '').length + 6);
  const innerW = w - 4; // border + padding

  return (
    <Box flexDirection="column" width={w}>
      {/* Top border */}
      <Text backgroundColor={C.bg} color={C.amber}>
        {'\u2554' + '\u2550'.repeat(w - 2) + '\u2557'}
      </Text>
      {/* Title */}
      <Text backgroundColor={C.bg}>
        <Text color={C.amber}>{'\u2551'} </Text>
        <Text bold color={C.amber}>{padLine(title || 'Confirm', innerW)}</Text>
        <Text color={C.amber}> {'\u2551'}</Text>
      </Text>
      {/* Separator */}
      <Text backgroundColor={C.bg}>
        <Text color={C.amber}>{'\u2551'} </Text>
        <Text color={C.border}>{'\u2500'.repeat(innerW)}</Text>
        <Text color={C.amber}> {'\u2551'}</Text>
      </Text>
      {/* Message lines */}
      {lines.map((line, i) => (
        <Text key={i} backgroundColor={C.bg}>
          <Text color={C.amber}>{'\u2551'} </Text>
          <Text color={C.text}>{padLine(line, innerW)}</Text>
          <Text color={C.amber}> {'\u2551'}</Text>
        </Text>
      ))}
      {/* Empty line */}
      <Text backgroundColor={C.bg}>
        <Text color={C.amber}>{'\u2551'} </Text>
        <Text>{padLine('', innerW)}</Text>
        <Text color={C.amber}> {'\u2551'}</Text>
      </Text>
      {/* Buttons */}
      <Text backgroundColor={C.bg}>
        <Text color={C.amber}>{'\u2551'} </Text>
        <Text color={C.green}>[Y]</Text>
        <Text color={C.text}>es  </Text>
        <Text color={C.red}>[N]</Text>
        <Text color={C.text}>o  </Text>
        <Text color={C.dim}>{padLine('(Esc to cancel)', Math.max(0, innerW - 16))}</Text>
        <Text color={C.amber}> {'\u2551'}</Text>
      </Text>
      {/* Bottom border */}
      <Text backgroundColor={C.bg} color={C.amber}>
        {'\u255A' + '\u2550'.repeat(w - 2) + '\u255D'}
      </Text>
    </Box>
  );
}
