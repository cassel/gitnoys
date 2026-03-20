// ASCII commit graph renderer
// Returns per-character color info for colored rendering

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
      col = columns.indexOf(null);
      if (col === -1) {
        col = columns.length;
        columns.push(commit.hash);
      } else {
        columns[col] = commit.hash;
      }
    }

    // Build colored graph chars: array of { char, colIndex }
    const chars = [];
    for (let i = 0; i < columns.length; i++) {
      if (i === col) {
        chars.push({ char: GLYPHS.commit, colIndex: i });
      } else if (columns[i] !== null) {
        chars.push({ char: GLYPHS.line, colIndex: i });
      } else {
        chars.push({ char: ' ', colIndex: -1 });
      }
      if (i < columns.length - 1) {
        chars.push({ char: ' ', colIndex: -1 });
      }
    }

    // Update columns for parents
    const parents = commit.parents || [];
    if (parents.length > 0) {
      columns[col] = parents[0];
    } else {
      columns[col] = null;
    }

    for (let p = 1; p < parents.length; p++) {
      const parentHash = parents[p];
      if (!columns.includes(parentHash)) {
        const emptyCol = columns.indexOf(null);
        if (emptyCol !== -1) {
          columns[emptyCol] = parentHash;
        } else {
          columns.push(parentHash);
        }
      }
    }

    while (columns.length > 0 && columns[columns.length - 1] === null) {
      columns.pop();
    }

    result.push({
      chars,
      graphLine: chars.map(c => c.char).join(''),
      col,
      isMerge: parents.length > 1,
    });
  }

  return result;
}
