import { AIDifficulty } from '../types';

export const ALL_LINES: number[][] = [
  // 5 Rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],

  // 5 Columns
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],

  // 2 Diagonals
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

export function generateRandomGrid(): number[] {
  const numbers = Array.from({ length: 25 }, (_, i) => i + 1);
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  return numbers;
}

export function generateSequentialGrid(): number[] {
  return Array.from({ length: 25 }, (_, i) => i + 1);
}

export function getCompletedLines(grid: number[], markedSet: Set<number>): number[][] {
  if (!grid || !Array.isArray(grid) || grid.length !== 25) return [];
  const completed: number[][] = [];
  for (const line of ALL_LINES) {
    const isLineDone = line.every(idx => {
      const num = grid[idx];
      return typeof num === 'number' && num >= 1 && num <= 25 && markedSet.has(num);
    });
    if (isLineDone) {
      completed.push(line);
    }
  }
  return completed;
}

export function getAIMove(
  aiGrid: number[],
  playerGrid: number[],
  markedNumbers: Set<number>,
  difficulty: AIDifficulty
): number {
  const availableNumbers: number[] = [];
  for (let i = 1; i <= 25; i++) {
    if (!markedNumbers.has(i)) {
      availableNumbers.push(i);
    }
  }

  if (availableNumbers.length === 0) return 1;
  if (availableNumbers.length === 1) return availableNumbers[0];

  // EASY: 70% random, 30% heuristic
  if (difficulty === 'easy') {
    if (Math.random() < 0.7) {
      return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
    }
  }

  // MEDIUM: Greedily check for instant line completion on AI grid, else score lines
  // HARD: Strategic evaluation considering line intersection weights, blocking opponent lines & maximizing potential
  const scores: Record<number, number> = {};
  for (const num of availableNumbers) {
    scores[num] = 0;
  }

  // Calculate score for AI's own lines
  for (const line of ALL_LINES) {
    const lineNums = line.map(idx => aiGrid[idx]);
    const markedInLine = lineNums.filter(n => markedNumbers.has(n)).length;
    const unmarkedInLine = lineNums.filter(n => !markedNumbers.has(n));

    if (unmarkedInLine.length === 1) {
      // One move away from completing line!
      const target = unmarkedInLine[0];
      if (scores[target] !== undefined) {
        scores[target] += (difficulty === 'hard' ? 120 : 80);
      }
    } else if (unmarkedInLine.length === 2) {
      // Two moves away
      for (const n of unmarkedInLine) {
        if (scores[n] !== undefined) {
          scores[n] += (difficulty === 'hard' ? 35 : 20);
        }
      }
    } else if (unmarkedInLine.length === 3) {
      // Three moves away
      for (const n of unmarkedInLine) {
        if (scores[n] !== undefined) {
          scores[n] += (difficulty === 'hard' ? 12 : 8);
        }
      }
    }
  }

  // In HARD mode, also evaluate opponent's grid defensively & position intersection
  if (difficulty === 'hard' && playerGrid && playerGrid.length === 25) {
    for (const line of ALL_LINES) {
      const lineNums = line.map(idx => playerGrid[idx]);
      const unmarkedInLine = lineNums.filter(n => !markedNumbers.has(n));
      // If player has 4/5 marked, this number could win for player on their turn
      if (unmarkedInLine.length === 1) {
        const target = unmarkedInLine[0];
        if (scores[target] !== undefined) {
          // If picking this helps AI too, huge bonus, but even if not, note the impact
          scores[target] += 40;
        }
      }
    }

    // Add positional cell value (center cell = index 12 is in 4 lines, corners are in 3 lines)
    const centerNum = aiGrid[12];
    if (scores[centerNum] !== undefined) {
      scores[centerNum] += 8;
    }
    const corners = [aiGrid[0], aiGrid[4], aiGrid[20], aiGrid[24]];
    for (const c of corners) {
      if (scores[c] !== undefined) {
        scores[c] += 4;
      }
    }
  }

  // Small random tie-breaker
  let bestScore = -Infinity;
  let bestNums: number[] = [];

  for (const num of availableNumbers) {
    const score = (scores[num] || 0) + Math.random() * 2;
    if (score > bestScore) {
      bestScore = score;
      bestNums = [num];
    } else if (Math.abs(score - bestScore) < 0.001) {
      bestNums.push(num);
    }
  }

  return bestNums[Math.floor(Math.random() * bestNums.length)];
}
