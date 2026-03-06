import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { C } from '../theme.js';

export function SearchOverlay({ onSearch, onClose }) {
  const [query, setQuery] = useState('');

  useInput((input, key) => {
    if (key.escape) {
      onClose?.();
      return;
    }
    if (key.return) {
      onSearch?.(query);
      return;
    }
    if (key.backspace || key.delete) {
      setQuery(q => q.slice(0, -1));
      return;
    }
    if (input && !key.ctrl && !key.meta) {
      setQuery(q => q + input);
    }
  });

  return (
    <Box>
      <Text color={C.amber}>/ </Text>
      <Text color={C.bright}>{query}</Text>
      <Text color={C.amber}>{'\u2588'}</Text>
      <Text color={C.dim}> (Enter: search  Esc: cancel)</Text>
    </Box>
  );
}
