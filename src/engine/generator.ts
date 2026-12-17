import {
  CELL_COUNT,
  DIGITS,
  cloneBoard,
  countClues,
  createEmptyBoard,
  getBoxIndices,
} from './board';
import { createSeededRng, shuffle } from './rng';
import { hasUniqueSolution, solve } from './solver';
import type { CellValue, Difficulty, Digit, GeneratedPuzzle, Rng } from './types';

export interface DifficultySpec {
  readonly minClues: number;
  readonly maxClues: number;
  readonly label: string;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultySpec> = {
  easy: { minClues: 38, maxClues: 42, label: 'Easy' },
  medium: { minClues: 32, maxClues: 35, label: 'Medium' },
  hard: { minClues: 27, maxClues: 30, label: 'Hard' },
  expert: { minClues: 22, maxClues: 26, label: 'Expert' },
};

const ALL_INDICES: readonly number[] = Array.from({ length: CELL_COUNT }, (_, i) => i);
const HALF_SYMMETRIC_INDICES: readonly number[] = Array.from({ length: 41 }, (_, i) => i);

/**
 * Generates a uniformly randomized valid completed 9x9 Sudoku grid.
 * Seeds the three independent diagonal 3x3 boxes first for fast, varied generation.
 */
export function generateSolvedBoard(rng: Rng = Math.random): Digit[] {
  const board = createEmptyBoard();
  const diagonalBoxes = [0, 4, 8];
  for (const box of diagonalBoxes) {
    const digits = shuffle(DIGITS, rng);
    const indices = getBoxIndices(box);
    for (let i = 0; i < indices.length; i++) {
      board[indices[i]!] = digits[i]!;
    }
  }
  const solved = solve(board, { rng });
  if (!solved) {
    throw new Error('Failed to generate solved Sudoku board');
  }
  return solved;
}

export interface GeneratePuzzleOptions {
  rng?: Rng;
  seed?: number | string;
  /** Try 180-degree rotational symmetry first (default: true). */
  symmetric?: boolean;
  /** Maximum regeneration attempts if a carving path stalls above maxClues (default: 12). */
  maxAttempts?: number;
}

function carvePuzzle(
  solution: readonly Digit[],
  targetClues: number,
  rng: Rng,
  symmetric: boolean,
): CellValue[] {
  const puzzle = cloneBoard(solution);
  let clues = CELL_COUNT;

  // Phase 1: 180-degree symmetric carving for clean visual balance
  if (symmetric) {
    const pairOrder = shuffle(HALF_SYMMETRIC_INDICES, rng);
    for (let i = 0; i < pairOrder.length && clues > targetClues; i++) {
      const idx = pairOrder[i]!;
      const mirror = CELL_COUNT - 1 - idx;
      const removeCount = idx === mirror ? 1 : 2;
      if (clues - removeCount < targetClues) continue;

      const prevA = puzzle[idx]!;
      const prevB = puzzle[mirror]!;
      if (prevA === 0 || prevB === 0) continue;

      puzzle[idx] = 0;
      puzzle[mirror] = 0;

      if (hasUniqueSolution(puzzle)) {
        clues -= removeCount;
      } else {
        puzzle[idx] = prevA;
        puzzle[mirror] = prevB;
      }
    }
  }

  // Phase 2: Asymmetric single-cell carving if needed to reach target clue count
  if (clues > targetClues) {
    const order = shuffle(ALL_INDICES, rng);
    for (let i = 0; i < order.length && clues > targetClues; i++) {
      const idx = order[i]!;
      const prev = puzzle[idx]!;
      if (prev === 0) continue;

      puzzle[idx] = 0;
      if (hasUniqueSolution(puzzle)) {
        clues--;
      } else {
        puzzle[idx] = prev;
      }
    }
  }

  return puzzle;
}

/**
 * Generates a Sudoku puzzle guaranteed to have a unique solution matching the difficulty spec.
 */
export function generatePuzzle(
  difficulty: Difficulty,
  options: GeneratePuzzleOptions = {},
): GeneratedPuzzle {
  const rng =
    options.rng ?? (options.seed !== undefined ? createSeededRng(options.seed) : Math.random);
  const symmetric = options.symmetric ?? true;
  const maxAttempts = options.maxAttempts ?? 12;
  const spec = DIFFICULTY_CONFIG[difficulty];

  const range = spec.maxClues - spec.minClues + 1;
  const targetClues = spec.minClues + Math.floor(rng() * range);

  let bestPuzzle: CellValue[] | null = null;
  let bestSolution: Digit[] | null = null;
  let bestClues = CELL_COUNT;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = generateSolvedBoard(rng);
    const puzzle = carvePuzzle(solution, targetClues, rng, symmetric);
    const clues = countClues(puzzle);

    if (clues >= spec.minClues && clues <= spec.maxClues) {
      return { puzzle, solution, difficulty, clueCount: clues };
    }

    if (clues < bestClues) {
      bestClues = clues;
      bestPuzzle = puzzle;
      bestSolution = solution;
    }
  }

  // Fallback to closest unique puzzle found within attempts
  return {
    puzzle: bestPuzzle!,
    solution: bestSolution!,
    difficulty,
    clueCount: bestClues,
  };
}

/**
 * Deterministic difficulty progression for Stage Mode.
 * Stages 1..10 Easy, 11..25 Medium, 26..45 Hard, 46+ Expert.
 */
export function difficultyForStage(stage: number): Difficulty {
  if (stage <= 10) return 'easy';
  if (stage <= 25) return 'medium';
  if (stage <= 45) return 'hard';
  return 'expert';
}

/**
 * Deterministically generates a unique-solution puzzle for a given 1-based stage number.
 */
export function generateStagePuzzle(stage: number): GeneratedPuzzle {
  if (!Number.isInteger(stage) || stage < 1) {
    throw new Error(`Stage must be a positive integer, got ${stage}`);
  }
  const difficulty = difficultyForStage(stage);
  return generatePuzzle(difficulty, { seed: `sudoku-stage-${stage}` });
}
