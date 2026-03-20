import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';
import { wordDiff } from '../git/diff.js';

export function DiffPanel({ diff, selectedFile, innerW, height, scroll = 0 }) {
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

  const maxLines = Math.max(1, (height || 30) - 5);
  const allLines = [];

  // Track line numbers
  let oldLine = 0;
  let newLine = 0;

  for (const hunk of fileDiff.hunks) {
    // Parse hunk header for line numbers
    const match = hunk.header.match(/@@ -(\d+)/);
    if (match) {
      oldLine = parseInt(match[1], 10);
      const match2 = hunk.header.match(/@@ -\d+(?:,\d+)? \+(\d+)/);
      newLine = match2 ? parseInt(match2[1], 10) : oldLine;
    }
    allLines.push({ type: 'header', content: hunk.header });

    // Collect consecutive remove/add pairs for word-level diff
    let i = 0;
    while (i < hunk.lines.length) {
      const line = hunk.lines[i];

      if (line.type === 'remove') {
        const removes = [];
        while (i < hunk.lines.length && hunk.lines[i].type === 'remove') {
          removes.push({ ...hunk.lines[i], lineNo: oldLine++ });
          i++;
        }
        const adds = [];
        while (i < hunk.lines.length && hunk.lines[i].type === 'add') {
          adds.push({ ...hunk.lines[i], lineNo: newLine++ });
          i++;
        }

        const maxPairs = Math.max(removes.length, adds.length);
        for (let p = 0; p < maxPairs; p++) {
          if (p < removes.length && p < adds.length) {
            const wd = wordDiff(removes[p].content, adds[p].content);
            allLines.push({ type: 'remove', content: removes[p].content, wordTokens: wd.oldTokens, lineNo: removes[p].lineNo });
            allLines.push({ type: 'add', content: adds[p].content, wordTokens: wd.newTokens, lineNo: adds[p].lineNo });
          } else if (p < removes.length) {
            allLines.push({ type: 'remove', content: removes[p].content, lineNo: removes[p].lineNo });
          } else {
            allLines.push({ type: 'add', content: adds[p].content, lineNo: adds[p].lineNo });
          }
        }
      } else {
        const ln = line.type === 'add' ? newLine++ : line.type === 'context' ? (oldLine++, newLine++) : null;
        allLines.push({ ...line, lineNo: typeof ln === 'number' ? ln - (line.type === 'context' ? 1 : 0) : undefined });
        i++;
      }
    }
  }

  const visible = allLines.slice(scroll, scroll + maxLines);
  const lineNoW = 4;
  const lineW = Math.max(1, innerW - lineNoW - 4);

  return (
    <Box flexDirection="column">
      <Text wrap="truncate">
        <Text color={C.dim}>DIFF: </Text>
        <Text color={C.cyan}>{trunc(fileDiff.newFile || fileDiff.oldFile, innerW - 8)}</Text>
      </Text>
      <Text wrap="truncate" color={C.border}>{'\u2500'.repeat(Math.min(60, innerW))}</Text>
      {visible.map((line, idx) => {
        if (line.type === 'header') {
          return <Text key={idx} wrap="truncate" color={C.cyan}>{'@ '}{trunc(line.content, lineW + lineNoW)}</Text>;
        }
        if (line.type === 'info') {
          return <Text key={idx} wrap="truncate" color={C.dim}>{trunc(line.content, lineW + lineNoW)}</Text>;
        }

        const pfx = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
        const baseColor = line.type === 'add' ? C.green : line.type === 'remove' ? C.red : C.dim;
        const lineNoStr = line.lineNo != null ? String(line.lineNo).padStart(lineNoW) : ' '.repeat(lineNoW);

        // Word-level highlighting
        if (line.wordTokens) {
          return (
            <Text key={idx} wrap="truncate">
              <Text color={C.dim}>{lineNoStr}</Text>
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
            <Text color={C.dim}>{lineNoStr}</Text>
            {pfx} {trunc(line.content, lineW)}
          </Text>
        );
      })}
      {allLines.length > maxLines && (
        <Text color={C.dim}> [{scroll + 1}-{Math.min(scroll + maxLines, allLines.length)} of {allLines.length}] [/]:scroll</Text>
      )}
    </Box>
  );
}
