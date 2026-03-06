import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';
import { wordDiff } from '../git/diff.js';

export function DiffPanel({ diff, selectedFile, innerW, height }) {
  if (!diff || diff.length === 0) {
    return (
      <Box flexDirection="column">
        <Text color={C.dim}> Select a file to view diff</Text>
      </Box>
    );
  }

  // Find the file entry matching selectedFile, or use first
  const fileDiff = diff.find(d => d.newFile === selectedFile || d.oldFile === selectedFile) || diff[0];
  if (!fileDiff) return <Text color={C.dim}> No diff available</Text>;

  const maxLines = Math.max(1, (height || 30) - 4);
  const allLines = [];

  for (const hunk of fileDiff.hunks) {
    allLines.push({ type: 'header', content: hunk.header });

    // Collect consecutive remove/add pairs for word-level diff
    let i = 0;
    while (i < hunk.lines.length) {
      const line = hunk.lines[i];

      if (line.type === 'remove') {
        // Look ahead for a matching add line
        const removes = [];
        while (i < hunk.lines.length && hunk.lines[i].type === 'remove') {
          removes.push(hunk.lines[i]);
          i++;
        }
        const adds = [];
        while (i < hunk.lines.length && hunk.lines[i].type === 'add') {
          adds.push(hunk.lines[i]);
          i++;
        }

        // Pair up removes and adds for word-level diff
        const maxPairs = Math.max(removes.length, adds.length);
        for (let p = 0; p < maxPairs; p++) {
          if (p < removes.length && p < adds.length) {
            // Word-level diff pair
            const wd = wordDiff(removes[p].content, adds[p].content);
            allLines.push({ type: 'remove', content: removes[p].content, wordTokens: wd.oldTokens });
            allLines.push({ type: 'add', content: adds[p].content, wordTokens: wd.newTokens });
          } else if (p < removes.length) {
            allLines.push({ type: 'remove', content: removes[p].content });
          } else {
            allLines.push({ type: 'add', content: adds[p].content });
          }
        }
      } else {
        allLines.push(line);
        i++;
      }
    }
  }

  const visible = allLines.slice(0, maxLines);
  const lineW = Math.max(1, innerW - 4);

  return (
    <Box flexDirection="column">
      <Text wrap="truncate">
        <Text color={C.dim}>DIFF: </Text>
        <Text color={C.cyan}>{trunc(fileDiff.newFile || fileDiff.oldFile, innerW - 8)}</Text>
      </Text>
      <Text wrap="truncate" color={C.border}>{'\u2500'.repeat(Math.min(40, innerW))}</Text>
      {visible.map((line, idx) => {
        if (line.type === 'header') {
          return <Text key={idx} wrap="truncate" color={C.cyan}>{'@ '}{trunc(line.content, lineW)}</Text>;
        }
        if (line.type === 'info') {
          return <Text key={idx} wrap="truncate" color={C.dim}>{trunc(line.content, lineW)}</Text>;
        }

        const pfx = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
        const baseColor = line.type === 'add' ? C.green : line.type === 'remove' ? C.red : C.dim;

        // Word-level highlighting
        if (line.wordTokens) {
          return (
            <Text key={idx} wrap="truncate">
              <Text color={baseColor}>{pfx} </Text>
              {line.wordTokens.map((tok, ti) => (
                <Text key={ti} color={tok.changed ? C.amber : baseColor} bold={tok.changed}>
                  {tok.text}
                </Text>
              ))}
            </Text>
          );
        }

        return (
          <Text key={idx} wrap="truncate" color={baseColor}>
            {pfx} {trunc(line.content, lineW)}
          </Text>
        );
      })}
      {allLines.length > maxLines && (
        <Text color={C.dim}> [{maxLines} of {allLines.length} lines shown]</Text>
      )}
    </Box>
  );
}
