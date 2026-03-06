// ASCII commit graph renderer
// Takes a list of commits (with parents) and renders graph lines

const GLYPHS = {
  commit: '\u25CF',    // ●
  line: '\u2502',      // │
  mergeLeft: '\u256D',  // ╭
  mergeRight: '\u256E', // ╮
  branchLeft: '\u2570', // ╰
  branchRight: '\u256F',// ╯
  cross: '\u253C',     // ┼
  horizontal: '\u2500', // ─
};

export function buildGraph(commits) {
  if (!commits.length) return [];

  // Track active columns (each column holds a commit hash we're drawing toward)
  const columns = [];
  const result = [];

  for (const commit of commits) {
    // Find which column this commit occupies
    let col = columns.indexOf(commit.hash);
    if (col === -1) {
      // New branch - find first empty column or add new one
      col = columns.indexOf(null);
      if (col === -1) {
        col = columns.length;
        columns.push(commit.hash);
      } else {
        columns[col] = commit.hash;
      }
    }

    // Build the graph line for this commit
    const graphChars = [];
    for (let i = 0; i < columns.length; i++) {
      if (i === col) {
        graphChars.push(GLYPHS.commit);
      } else if (columns[i] !== null) {
        graphChars.push(GLYPHS.line);
      } else {
        graphChars.push(' ');
      }
      if (i < columns.length - 1) graphChars.push(' ');
    }

    // Now update columns for parents
    const parents = commit.parents || [];
    // First parent continues in same column
    if (parents.length > 0) {
      columns[col] = parents[0];
    } else {
      columns[col] = null;
    }

    // Additional parents get new columns (merge)
    for (let p = 1; p < parents.length; p++) {
      const parentHash = parents[p];
      // Check if parent is already tracked
      if (!columns.includes(parentHash)) {
        const emptyCol = columns.indexOf(null);
        if (emptyCol !== -1) {
          columns[emptyCol] = parentHash;
        } else {
          columns.push(parentHash);
        }
      }
    }

    // Clean up trailing null columns
    while (columns.length > 0 && columns[columns.length - 1] === null) {
      columns.pop();
    }

    result.push({
      graphLine: graphChars.join(''),
      col,
      isMerge: parents.length > 1,
    });
  }

  return result;
}
