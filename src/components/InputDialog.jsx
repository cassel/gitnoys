import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { C } from '../theme.js';

export function InputDialog({ title, message, initialValue, onConfirm, onCancel }) {
  const [value, setValue] = useState(initialValue || '');

  useInput((input, key) => {
    if (key.return) {
      onConfirm?.(value);
      return;
    }
    if (key.escape) {
      onCancel?.();
      return;
    }
    if (key.backspace || key.delete) {
      setValue(v => v.slice(0, -1));
      return;
    }
    if (input && !key.ctrl && !key.meta) {
      setValue(v => v + input);
    }
  });

  return (
    <Box
      flexDirection="column"
      borderStyle="double"
      borderColor={C.cyan}
      paddingX={2}
      paddingY={1}
    >
      <Text bold color={C.cyan}>{title || 'Input'}</Text>
      <Text color={C.border}>{'\u2500'.repeat(30)}</Text>
      <Text color={C.text}>{message || ''}</Text>
      <Text> </Text>
      <Text>
        <Text color={C.green}>{'\u25B8'} </Text>
        <Text color={C.bright}>{value}</Text>
        <Text color={C.amber}>{'\u2588'}</Text>
      </Text>
      <Text> </Text>
      <Text color={C.dim}>Enter: confirm  Esc: cancel</Text>
    </Box>
  );
}
