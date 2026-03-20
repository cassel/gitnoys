import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { C } from '../theme.js';

function padLine(str, width) {
  const len = str.length;
  return str + ' '.repeat(Math.max(0, width - len));
}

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

  const w = 50;
  const innerW = w - 4;

  return (
    <Box flexDirection="column" width={w}>
      <Text backgroundColor={C.bg} color={C.cyan}>
        {'\u2554' + '\u2550'.repeat(w - 2) + '\u2557'}
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text bold color={C.cyan}>{padLine(title || 'Input', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text color={C.border}>{'\u2500'.repeat(innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text color={C.text}>{padLine(message || '', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text>{padLine('', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text color={C.green}>{'\u25B8'} </Text>
        <Text color={C.bright}>{value}</Text>
        <Text color={C.amber}>{'\u2588'}</Text>
        <Text>{padLine('', Math.max(0, innerW - value.length - 3))}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text>{padLine('', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text color={C.dim}>{padLine('Enter: confirm  Esc: cancel', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg} color={C.cyan}>
        {'\u255A' + '\u2550'.repeat(w - 2) + '\u255D'}
      </Text>
    </Box>
  );
}
