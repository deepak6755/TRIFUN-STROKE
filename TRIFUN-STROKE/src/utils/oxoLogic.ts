import { OxoGridSize, OxoLetter, CompletedOxoLine, AIDifficulty, PlayerId } from '../types';

// Check all possible 3-in-a-row lines on an NxN grid
export function getAllTripletLines(size: OxoGridSize): [number, number, number][] {
  const lines: [number, number, number][] = [];

  // Horizontal triplets
  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 3; c++) {
      const i1 = r * size + c;
      const i2 = r * size + c + 1;
      const i3 = r * size + c + 2;
      lines.push([i1, i2, i3]);
    }
  }

  // Vertical triplets
  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - 3; r++) {
      const i1 = r * size + c;
      const i2 = (r + 1) * size + c;
      const i3 = (r + 2) * size + c;
      lines.push([i1, i2, i3]);
    }
  }

  // Diagonal (top-left to bottom-right) triplets
  for (let r = 0; r <= size - 3; r++) {
    for (let c = 0; c <= size - 3; c++) {
      const i1 = r * size + c;
      const i2 = (r + 1) * size + c + 1;
      const i3 = (r + 2) * size + c + 2;
      lines.push([i1, i2, i3]);
    }
  }

  // Anti-diagonal (top-right to bottom-left) triplets
  for (let r = 0; r <= size - 3; r++) {
    for (let c = 2; c < size; c++) {
      const i1 = r * size + c;
      const i2 = (r + 1) * size + c - 1;
      const i3 = (r + 2) * size + c - 2;
      lines.push([i1, i2, i3]);
    }
  }

  return lines;
}

// Check newly formed "O-X-O" sequences after placing a letter at cellIndex
export function checkNewOxoSequences(
  board: OxoLetter[],
  size: OxoGridSize,
  placedIndex: number,
  existingLines: CompletedOxoLine[],
  playerId: PlayerId
): CompletedOxoLine[] {
  const allLines = getAllTripletLines(size);
  const existingKeys = new Set(existingLines.map(l => l.indices.join('-')));
  const newLines: CompletedOxoLine[] = [];

  const playerColor = playerId === 'p1' ? '#38bdf8' : '#a855f7';

  for (const triplet of allLines) {
    if (triplet.includes(placedIndex)) {
      const key = triplet.join('-');
      if (!existingKeys.has(key)) {
        const [a, b, c] = triplet;
        if (board[a] === 'O' && board[b] === 'X' && board[c] === 'O') {
          newLines.push({
            indices: triplet,
            by: playerId,
            color: playerColor,
          });
        }
      }
    }
  }

  return newLines;
}

// Tic-Tac-Toe Win Check (3 in a row for 3x3, 4 in a row for 4x4, 5 in a row for 5x5)
export function checkTicTacToeWinner(
  board: OxoLetter[],
  size: OxoGridSize
): { winner: 'X' | 'O' | null; winLine: number[] | null; isDraw: boolean } {
  const winLength = size === 3 ? 3 : size === 4 ? 4 : 4; // 4 in a row on 4x4 and 5x5
  const winLines: number[][] = [];

  // Horizontal lines
  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - winLength; c++) {
      const line: number[] = [];
      for (let k = 0; k < winLength; k++) line.push(r * size + c + k);
      winLines.push(line);
    }
  }

  // Vertical lines
  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - winLength; r++) {
      const line: number[] = [];
      for (let k = 0; k < winLength; k++) line.push((r + k) * size + c);
      winLines.push(line);
    }
  }

  // Diagonals
  for (let r = 0; r <= size - winLength; r++) {
    for (let c = 0; c <= size - winLength; c++) {
      const line: number[] = [];
      for (let k = 0; k < winLength; k++) line.push((r + k) * size + c + k);
      winLines.push(line);
    }
  }

  // Anti-diagonals
  for (let r = 0; r <= size - winLength; r++) {
    for (let c = winLength - 1; c < size; c++) {
      const line: number[] = [];
      for (let k = 0; k < winLength; k++) line.push((r + k) * size + c - k);
      winLines.push(line);
    }
  }

  for (const line of winLines) {
    const first = board[line[0]];
    if (first && line.every(idx => board[idx] === first)) {
      return { winner: first, winLine: line, isDraw: false };
    }
  }

  const isFull = board.every(cell => cell !== null);
  return { winner: null, winLine: null, isDraw: isFull };
}

// AI for OXO Word Mode
export function getAiOxoMove(
  board: OxoLetter[],
  size: OxoGridSize,
  existingLines: CompletedOxoLine[],
  difficulty: AIDifficulty
): { cellIndex: number; letter: 'O' | 'X' } {
  const emptyIndices = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter(idx => idx !== -1);

  if (emptyIndices.length === 0) {
    return { cellIndex: 0, letter: 'O' };
  }

  if (difficulty === 'easy') {
    const randomCell = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const randomLetter: 'O' | 'X' = Math.random() > 0.5 ? 'O' : 'X';
    return { cellIndex: randomCell, letter: randomLetter };
  }

  // For Medium & Hard:
  // 1. Check if any move immediately completes an "O-X-O"
  const allLines = getAllTripletLines(size);
  const existingKeys = new Set(existingLines.map(l => l.indices.join('-')));

  for (const cell of emptyIndices) {
    for (const testLetter of ['O', 'X'] as ('O' | 'X')[]) {
      const tempBoard = [...board];
      tempBoard[cell] = testLetter;

      let makesPoint = false;
      for (const [a, b, c] of allLines) {
        if ([a, b, c].includes(cell) && !existingKeys.has(`${a}-${b}-${c}`)) {
          if (tempBoard[a] === 'O' && tempBoard[b] === 'X' && tempBoard[c] === 'O') {
            makesPoint = true;
            break;
          }
        }
      }

      if (makesPoint) {
        return { cellIndex: cell, letter: testLetter };
      }
    }
  }

  // 2. On Hard: Avoid placing letters that give opponent an immediate point on next turn
  if (difficulty === 'hard') {
    const safeMoves: { cellIndex: number; letter: 'O' | 'X' }[] = [];

    for (const cell of emptyIndices) {
      for (const testLetter of ['O', 'X'] as ('O' | 'X')[]) {
        const tempBoard = [...board];
        tempBoard[cell] = testLetter;

        // Check if this leaves a free point for opponent
        let givesPointToOpponent = false;
        const remainingEmpty = tempBoard
          .map((v, i) => (v === null ? i : -1))
          .filter(i => i !== -1);

        for (const oppCell of remainingEmpty) {
          for (const oppLetter of ['O', 'X'] as ('O' | 'X')[]) {
            const oppBoard = [...tempBoard];
            oppBoard[oppCell] = oppLetter;
            for (const [a, b, c] of allLines) {
              if ([a, b, c].includes(oppCell) && !existingKeys.has(`${a}-${b}-${c}`)) {
                if (oppBoard[a] === 'O' && oppBoard[b] === 'X' && oppBoard[c] === 'O') {
                  givesPointToOpponent = true;
                  break;
                }
              }
            }
            if (givesPointToOpponent) break;
          }
          if (givesPointToOpponent) break;
        }

        if (!givesPointToOpponent) {
          safeMoves.push({ cellIndex: cell, letter: testLetter });
        }
      }
    }

    if (safeMoves.length > 0) {
      return safeMoves[Math.floor(Math.random() * safeMoves.length)];
    }
  }

  // Fallback
  const randomCell = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  const randomLetter: 'O' | 'X' = Math.random() > 0.5 ? 'O' : 'X';
  return { cellIndex: randomCell, letter: randomLetter };
}

// AI for Tic-Tac-Toe
export function getAiTicTacToeMove(
  board: OxoLetter[],
  size: OxoGridSize,
  aiLetter: 'O' | 'X',
  humanLetter: 'O' | 'X',
  difficulty: AIDifficulty
): number {
  const emptyIndices = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter(idx => idx !== -1);

  if (emptyIndices.length === 0) return 0;

  if (difficulty === 'easy') {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  // 1. Can AI win immediately?
  for (const cell of emptyIndices) {
    const tempBoard = [...board];
    tempBoard[cell] = aiLetter;
    if (checkTicTacToeWinner(tempBoard, size).winner === aiLetter) {
      return cell;
    }
  }

  // 2. Can opponent win immediately? Block them!
  for (const cell of emptyIndices) {
    const tempBoard = [...board];
    tempBoard[cell] = humanLetter;
    if (checkTicTacToeWinner(tempBoard, size).winner === humanLetter) {
      return cell;
    }
  }

  // 3. Take Center on 3x3 if available
  if (size === 3 && board[4] === null) {
    return 4;
  }

  // 4. Take corners if available
  if (size === 3) {
    const corners = [0, 2, 6, 8].filter(idx => board[idx] === null);
    if (corners.length > 0 && (difficulty === 'hard' || Math.random() > 0.3)) {
      return corners[Math.floor(Math.random() * corners.length)];
    }
  }

  return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
}
