import React from 'react';
import { Box, Text } from 'ink';
import { C } from '../theme.js';
import { trunc } from '../utils/truncate.js';
import { buildGraph } from '../utils/graph.js';

export function CommitPanel({ commits, cursor, focused, innerW, height }) {
  const msgW = Math.max(10, innerW - 40);
  const maxVisible = Math.max(1, (height || 20) - 4);

  // Calculate scroll window
  const scrollStart = Math.max(0, Math.min(cursor - Math.floor(maxVisible / 2), commits.length - maxVisible));
  const visibleCommits = commits.slice(scrollStart, scrollStart + maxVisible);
  const graphData = buildGraph(commits);
  const visibleGraph = graphData.slice(scrollStart, scrollStart + maxVisible);

  return (
    <Box flexDirection="column">
      <Text wrap="truncate" color={C.dim}>
        {'  GRAPH  HASH    AUTHOR     DATE       MESSAGE'}
      </Text>
      <Text wrap="truncate" color={C.border}>{'\u2500'.repeat(Math.min(60, innerW))}</Text>
      {visibleCommits.map((c, vi) => {
        const i = vi + scrollStart;
        const isActive = focused && i === cursor;
        const marker = isActive ? '\u25B8' : ' ';
        const graph = visibleGraph[vi]?.graphLine || '';
        const tag = c.refs?.find(r => r.type === 'tag');
        const tagStr = tag ? ` [${tag.name}]` : '';
        const msg = trunc(c.subject + tagStr, msgW);

        return (
          <Text key={c.hash} wrap="truncate" backgroundColor={isActive ? C.bgSelect : undefined}>
            <Text color={isActive ? C.bright : C.dim}>{marker} </Text>
            <Text color={C.dim}>{trunc(graph, 8).padEnd(8)}</Text>
            <Text color={C.cyan}>{c.shortHash.padEnd(8)}</Text>
            <Text color={C.green}>{trunc(c.author, 10).padEnd(11)}</Text>
            <Text color={C.dim}>{trunc(c.date, 10).padEnd(11)}</Text>
            <Text color={C.bright}>{msg}</Text>
          </Text>
        );
      })}
      {commits.length === 0 && <Text color={C.dim}>No commits.</Text>}
      {commits.length > maxVisible && (
        <Text color={C.dim}> [{scrollStart + 1}-{Math.min(scrollStart + maxVisible, commits.length)} of {commits.length}]</Text>
      )}
    </Box>
  );
}
