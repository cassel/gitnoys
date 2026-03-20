import React, { useState, useRef } from 'react';
import { Box, Text, useInput } from 'ink';
import { C, getThemeList, getThemeName, setTheme, getGraphColor } from '../theme.js';

function padLine(str, width) {
  return str + ' '.repeat(Math.max(0, width - str.length));
}

export function ThemeSelector({ onClose }) {
  const themes = getThemeList();
  const originalId = useRef(getThemeName());
  const [cursor, setCursor] = useState(Math.max(0, themes.findIndex(t => t.id === originalId.current)));

  useInput((input, key) => {
    if (key.escape || input === 'q') {
      setTheme(originalId.current);
      onClose?.();
      return;
    }
    if (input === 't' || key.return) {
      setTheme(themes[cursor].id);
      onClose?.();
      return;
    }
    if (key.upArrow) {
      setCursor(c => Math.max(0, c - 1));
      return;
    }
    if (key.downArrow) {
      setCursor(c => Math.min(themes.length - 1, c + 1));
      return;
    }
  });

  // Live preview
  const previewId = themes[cursor]?.id;
  if (previewId && previewId !== getThemeName()) {
    setTheme(previewId);
  }

  const w = 48;
  const innerW = w - 4;

  return (
    <Box flexDirection="column" width={w}>
      <Text backgroundColor={C.bg} color={C.cyan}>
        {'\u2554' + '\u2550'.repeat(w - 2) + '\u2557'}
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text bold color={C.cyan}>{padLine('Select Theme', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text color={C.dim}>{padLine('\u2191\u2193:preview  Enter/t:apply  Esc:cancel', innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      <Text backgroundColor={C.bg}>
        <Text color={C.cyan}>{'\u2551'} </Text>
        <Text color={C.border}>{'\u2500'.repeat(innerW)}</Text>
        <Text color={C.cyan}> {'\u2551'}</Text>
      </Text>
      {themes.map((t, i) => {
        const isActive = i === cursor;
        const isOriginal = t.id === originalId.current;
        const marker = isActive ? '\u25B8' : ' ';
        // Build the dots string for padding calculation
        const dotsLen = 8;
        const nameStr = t.name;
        const pad = Math.max(0, innerW - 2 - nameStr.length - 1 - dotsLen - (isOriginal ? 2 : 0));

        return (
          <Text key={t.id} backgroundColor={isActive ? C.bgSelect : C.bg}>
            <Text color={C.cyan}>{'\u2551'} </Text>
            <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
            <Text color={isActive ? C.bright : C.text}>{nameStr}</Text>
            <Text>{' '.repeat(pad)}</Text>
            {[0, 1, 2, 3, 4, 5, 6, 7].map(ci => (
              <Text key={ci} color={getGraphColor(ci)}>{'\u25CF'}</Text>
            ))}
            {isOriginal ? <Text color={C.amber}> *</Text> : null}
            <Text color={C.cyan}> {'\u2551'}</Text>
          </Text>
        );
      })}
      <Text backgroundColor={C.bg} color={C.cyan}>
        {'\u255A' + '\u2550'.repeat(w - 2) + '\u255D'}
      </Text>
    </Box>
  );
}
