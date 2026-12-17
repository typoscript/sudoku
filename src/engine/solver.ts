import {
  ALL_CANDIDATES_MASK,
  BOARD_SIZE,
  CELL_COUNT,
  boxOf,
  colOf,
  digitBit,
  getPeers,
  isValidIndex,
  notesToDigits,
  rowOf,
} from './board';
import { shuffle } from './rng';
import type { CellValue, Digit, Rng } from './types';

function popcount9(mask: number): number {
  let m = mask & ALL_CANDIDATES_MASK;
  let count = 0;
  while (m !== 0) {
    m &= m - 1;
    count++;
  }
  return count;
}

/**
 * Computes candidate bitmask for an empty cell (returns 0 if cell is already filled).
 */
export function getCandidatesMask(board: readonly CellValue[], index: number): number {
  if (!isValidIndex(index) || (board[index] ?? 0) !== 0) {
    return 0;
  }
  let used = 0;
  const peers = getPeers(index);
  for (let i = 0; i < peers.length; i++) {
    const val = board[peers[i]!] ?? 0;
    if (val !== 0) {
      used |= digitBit(val);
    }
  }
  return ALL_CANDIDATES_MASK & ~used;
}

/**
 * Returns all legal candidate digits for an empty cell.
 */
export function getCandidates(board: readonly CellValue[], index: number): Digit[] {
  return notesToDigits(getCandidatesMask(board, index));
}

interface SolverState {
  grid: CellValue[];
  rowMask: Int32Array;
  colMask: Int32Array;
  boxMask: Int32Array;
  emptyCells: number[];
}

function initSolverState(board: readonly CellValue[]): SolverState | null {
  if (board.length !== CELL_COUNT) return null;

  const grid = board.slice();
  const rowMask = new Int32Array(BOARD_SIZE);
  const colMask = new Int32Array(BOARD_SIZE);
  const boxMask = new Int32Array(BOARD_SIZE);
  const emptyCells: number[] = [];

  for (let i = 0; i < CELL_COUNT; i++) {
    const val = grid[i] ?? 0;
    if (val === 0) {
      emptyCells.push(i);
      continue;
    }
    const bit = digitBit(val);
    const r = rowOf(i);
    const c = colOf(i);
    const b = boxOf(i);
    if ((rowMask[r]! & bit) !== 0 || (colMask[c]! & bit) !== 0 || (boxMask[b]! & bit) !== 0) {
      return null; // Invalid starting board (duplicate in row/col/box)
    }
    rowMask[r] = rowMask[r]! | bit;
    colMask[c] = colMask[c]! | bit;
    boxMask[b] = boxMask[b]! | bit;
  }

  return { grid, rowMask, colMask, boxMask, emptyCells };
}

function selectMrvSlot(state: SolverState, startPos: number): { pos: number; mask: number } {
  const { emptyCells, rowMask, colMask, boxMask } = state;
  let bestPos = startPos;
  let bestMask = 0;
  let bestCount = 10;

  for (let p = startPos; p < emptyCells.length; p++) {
    const cell = emptyCells[p]!;
    const used = rowMask[rowOf(cell)]! | colMask[colOf(cell)]! | boxMask[boxOf(cell)]!;
    const mask = ALL_CANDIDATES_MASK & ~used;
    const count = popcount9(mask);
    if (count < bestCount) {
      bestCount = count;
      bestPos = p;
      bestMask = mask;
      if (count <= 1) break;
    }
  }

  return { pos: bestPos, mask: bestMask };
}

function maskToDigitsOrdered(mask: number, rng?: Rng): Digit[] {
  const digits = notesToDigits(mask);
  return rng ? shuffle(digits, rng) : digits;
}

export interface SolveOptions {
  /** Provide an RNG to randomize candidate exploration order (used by generator). */
  rng?: Rng;
}

/**
 * Solves a Sudoku board using bitmask constraint propagation + MRV backtracking.
 * Returns a completed 81-cell solution or null if unsolvable.
 */
export function solve(board: readonly CellValue[], options: SolveOptions = {}): Digit[] | null {
  const state = initSolverState(board);
  if (!state) return null;

  const { grid, rowMask, colMask, boxMask, emptyCells } = state;
  const totalEmpty = emptyCells.length;
  const rng = options.rng;

  function backtrack(depth: number): boolean {
    if (depth === totalEmpty) {
      return true;
    }

    const { pos, mask } = selectMrvSlot(state!, depth);
    if (mask === 0) return false;

    // Swap chosen MRV cell into position `depth`
    const cell = emptyCells[pos]!;
    emptyCells[pos] = emptyCells[depth]!;
    emptyCells[depth] = cell;

    const r = rowOf(cell);
    const c = colOf(cell);
    const b = boxOf(cell);

    if (rng) {
      const digits = maskToDigitsOrdered(mask, rng);
      for (let i = 0; i < digits.length; i++) {
        const d = digits[i]!;
        const bit = digitBit(d);
        grid[cell] = d;
        rowMask[r] = rowMask[r]! | bit;
        colMask[c] = colMask[c]! | bit;
        boxMask[b] = boxMask[b]! | bit;

        if (backtrack(depth + 1)) return true;

        grid[cell] = 0;
        rowMask[r] = rowMask[r]! & ~bit;
        colMask[c] = colMask[c]! & ~bit;
        boxMask[b] = boxMask[b]! & ~bit;
      }
    } else {
      let remaining = mask;
      while (remaining !== 0) {
        const bit = remaining & -remaining;
        remaining &= remaining - 1;
        const d = (Math.clz32(bit) ^ 31) + 1;
        grid[cell] = d as Digit;
        rowMask[r] = rowMask[r]! | bit;
        colMask[c] = colMask[c]! | bit;
        boxMask[b] = boxMask[b]! | bit;

        if (backtrack(depth + 1)) return true;

        grid[cell] = 0;
        rowMask[r] = rowMask[r]! & ~bit;
        colMask[c] = colMask[c]! & ~bit;
        boxMask[b] = boxMask[b]! & ~bit;
      }
    }

    // Restore swap order on backtrack
    emptyCells[depth] = emptyCells[pos]!;
    emptyCells[pos] = cell;
    return false;
  }

  return backtrack(0) ? (grid as Digit[]) : null;
}

/**
 * Counts the number of valid solutions for `board`, stopping early once `limit` is reached.
 */
export function countSolutions(board: readonly CellValue[], limit = 2): number {
  if (limit <= 0) return 0;
  const state = initSolverState(board);
  if (!state) return 0;

  const { grid, rowMask, colMask, boxMask, emptyCells } = state;
  const totalEmpty = emptyCells.length;
  let solutions = 0;

  function backtrack(depth: number): void {
    if (solutions >= limit) return;
    if (depth === totalEmpty) {
      solutions++;
      return;
    }

    const { pos, mask } = selectMrvSlot(state!, depth);
    if (mask === 0) return;

    const cell = emptyCells[pos]!;
    emptyCells[pos] = emptyCells[depth]!;
    emptyCells[depth] = cell;

    const r = rowOf(cell);
    const c = colOf(cell);
    const b = boxOf(cell);

    let remaining = mask;
    while (remaining !== 0 && solutions < limit) {
      const bit = remaining & -remaining;
      remaining &= remaining - 1;
      const d = (Math.clz32(bit) ^ 31) + 1;

      grid[cell] = d as Digit;
      rowMask[r] = rowMask[r]! | bit;
      colMask[c] = colMask[c]! | bit;
      boxMask[b] = boxMask[b]! | bit;

      backtrack(depth + 1);

      grid[cell] = 0;
      rowMask[r] = rowMask[r]! & ~bit;
      colMask[c] = colMask[c]! & ~bit;
      boxMask[b] = boxMask[b]! & ~bit;
    }

    emptyCells[depth] = emptyCells[pos]!;
    emptyCells[pos] = cell;
  }

  backtrack(0);
  return solutions;
}

/**
 * Returns true if and only if the board has exactly one valid Sudoku solution.
 */
export function hasUniqueSolution(board: readonly CellValue[]): boolean {
  return countSolutions(board, 2) === 1;
}
