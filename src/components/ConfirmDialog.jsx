import React from 'react';
import { Box, Text, useInput } from 'ink';
import { C } from '../theme.js';

export function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  useInput((input, key) => {
    if (input === 'y' || input === 'Y' || key.return) {
      onConfirm?.();
    } else if (input === 'n' || input === 'N' || key.escape) {
      onCancel?.();
    }
  });

  const lines = (message || '').split('\n');

  return (
    <Box
      flexDirection="column"
      borderStyle="double"
      borderColor={C.amber}
      paddingX={2}
      paddingY={1}
    >
      <Text bold color={C.amber}>{title || 'Confirm'}</Text>
      <Text color={C.border}>{'\u2500'.repeat(30)}</Text>
      {lines.map((line, i) => (
        <Text key={i} color={C.text}>{line}</Text>
      ))}
      <Text> </Text>
      <Text>
        <Text color={C.green}>[Y]</Text>
        <Text color={C.text}>es  </Text>
        <Text color={C.red}>[N]</Text>
        <Text color={C.text}>o  </Text>
        <Text color={C.dim}>(Esc to cancel)</Text>
      </Text>
    </Box>
  );
}
