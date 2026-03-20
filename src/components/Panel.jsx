import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';

export function Panel({ title, titleColor = C.cyan, focused = false, width, height, shortcut, children }) {
  const bc = focused ? C.borderFocus : C.border;
  const innerW = Math.max(1, (width || 40) - 2);
  const badge = shortcut ? `${shortcut}` : '';
  const titleStr = badge ? ` ${badge}:${title} ` : ` ${title} `;
  const fillLen = Math.max(0, innerW - titleStr.length - 4);

  return (
    <Box flexDirection="column" width={width} height={height} overflow="hidden">
      <Text wrap="truncate">
        <Text color={bc}>{'\u2554\u2550\u2550\u2561'}</Text>
        {badge ? (
          <>
            <Text color={focused ? C.bright : C.dim}> {badge}:</Text>
            <Text bold color={focused ? C.bright : titleColor}>{title} </Text>
          </>
        ) : (
          <Text bold color={focused ? C.bright : titleColor}>{titleStr}</Text>
        )}
        <Text color={bc}>{'\u255E' + '\u2550'.repeat(fillLen) + '\u2557'}</Text>
      </Text>
      <Box
        flexDirection="column"
        flexGrow={1}
        overflow="hidden"
        borderStyle="double"
        borderLeft
        borderRight
        borderTop={false}
        borderBottom={false}
        borderColor={bc}
        paddingLeft={1}
        paddingRight={0}
      >
        {children}
      </Box>
      <Text wrap="truncate" color={bc}>{'\u255A' + '\u2550'.repeat(innerW) + '\u255D'}</Text>
    </Box>
  );
}
