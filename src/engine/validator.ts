import {
  CELL_COUNT,
  DIGITS,
  boxOf,
  colOf,
  getBoxIndices,
  getColIndices,
  getPeers,
  getRowIndices,
  isValidIndex,
  rowOf,
} from './board';
import type { CellValue, Digit, RelatedCells } from './types';

/**
 * Checks whether placing `digit` at `index` conflicts with any peer on `board`.
 */
export function isValidPlacement(
  board: readonly CellValue[],
  index: number,
  digit: Digit,
): boolean {
  if (!isValidIndex(index)) return false;
  const peers = getPeers(index);
  for (let i = 0; i < peers.length; i++) {
    if (board[peers[i]!] === digit) {
      return false;
    }
  }
  return true;
}

/**
 * Finds all cell indices that currently participate in a row, column, or 3x3 box duplicate.
 */
export function findConflicts(board: readonly CellValue[]): Set<number> {
  const conflicts = new Set<number>();
  for (let i = 0; i < CELL_COUNT; i++) {
    const val = board[i] ?? 0;
    if (val === 0) continue;
    const peers = getPeers(i);
    for (let p = 0; p < peers.length; p++) {
      const peerIdx = peers[p]!;
      if (board[peerIdx] === val) {
        conflicts.add(i);
        conflicts.add(peerIdx);
      }
    }
  }
  return conflicts;
}

/**
 * True if the board has the right length and no conflicting digits among filled cells.
 */
export function isBoardValid(board: readonly CellValue[]): boolean {
  if (board.length !== CELL_COUNT) return false;
  return findConflicts(board).size === 0;
}

/**
 * True if all 81 cells are filled with digits 1..9 and satisfy all Sudoku constraints.
 */
export function isBoardComplete(board: readonly CellValue[]): boolean {
  if (board.length !== CELL_COUNT) return false;
  for (let i = 0; i < CELL_COUNT; i++) {
    if ((board[i] ?? 0) === 0) return false;
  }
  return findConflicts(board).size === 0;
}

/**
 * True if a user-filled cell does not match the unique solution.
 */
export function isCellMistake(
  board: readonly CellValue[],
  solution: readonly Digit[],
  index: number,
): boolean {
  if (!isValidIndex(index)) return false;
  const value = board[index] ?? 0;
  return value !== 0 && value !== solution[index];
}

/**
 * Returns row, column, box, and peer indices for UI highlighting around a selected cell.
 */
export function getRelatedCells(index: number): RelatedCells {
  if (!isValidIndex(index)) {
    return { row: [], col: [], box: [], peers: [] };
  }
  return {
    row: getRowIndices(rowOf(index)),
    col: getColIndices(colOf(index)),
    box: getBoxIndices(boxOf(index)),
    peers: getPeers(index),
  };
}

/**
 * Returns all cell indices on the board currently holding `digit`.
 */
export function getSameDigitIndices(
  board: readonly CellValue[],
  digit: Digit,
): number[] {
  const result: number[] = [];
  for (let i = 0; i < CELL_COUNT; i++) {
    if (board[i] === digit) {
      result.push(i);
    }
  }
  return result;
}

/**
 * Returns how many placements remain (0..9) for each digit 1..9.
 * When `solution` is provided, only correctly placed digits are deducted so
 * mistakes left on the board do not distort remaining counts.
 */
export function getRemainingDigitCounts(
  board: readonly CellValue[],
  solution?: readonly Digit[],
): Record<Digit, number> {
  const counts: Record<Digit, number> = {
    1: 9,
    2: 9,
    3: 9,
    4: 9,
    5: 9,
    6: 9,
    7: 9,
    8: 9,
    9: 9,
  };
  for (let i = 0; i < CELL_COUNT; i++) {
    const val = board[i] ?? 0;
    if (val === 0) continue;
    if (solution && val !== solution[i]) continue;
    counts[val] = Math.max(0, counts[val] - 1);
  }
  for (const d of DIGITS) {
    if (counts[d] < 0) counts[d] = 0;
  }
  return counts;
}
