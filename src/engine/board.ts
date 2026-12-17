import type { CellValue, Digit } from './types';

export const BOARD_SIZE = 9;
export const BOX_SIZE = 3;
export const CELL_COUNT = 81;
export const ALL_CANDIDATES_MASK = 0x1ff; // 9 bits set (digits 1..9)
export const DIGITS: readonly Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function isValidIndex(index: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < CELL_COUNT;
}

export function isDigit(value: number): value is Digit {
  return Number.isInteger(value) && value >= 1 && value <= 9;
}

export function isCellValue(value: number): value is CellValue {
  return value === 0 || isDigit(value);
}

export function rowOf(index: number): number {
  return Math.floor(index / BOARD_SIZE);
}

export function colOf(index: number): number {
  return index % BOARD_SIZE;
}

export function boxOf(index: number): number {
  return Math.floor(rowOf(index) / BOX_SIZE) * BOX_SIZE + Math.floor(colOf(index) / BOX_SIZE);
}

export function indexOf(row: number, col: number): number {
  return row * BOARD_SIZE + col;
}

const ROW_INDICES: readonly (readonly number[])[] = Array.from({ length: BOARD_SIZE }, (_, r) =>
  Array.from({ length: BOARD_SIZE }, (_, c) => r * BOARD_SIZE + c),
);

const COL_INDICES: readonly (readonly number[])[] = Array.from({ length: BOARD_SIZE }, (_, c) =>
  Array.from({ length: BOARD_SIZE }, (_, r) => r * BOARD_SIZE + c),
);

const BOX_INDICES: readonly (readonly number[])[] = Array.from({ length: BOARD_SIZE }, (_, b) => {
  const startRow = Math.floor(b / BOX_SIZE) * BOX_SIZE;
  const startCol = (b % BOX_SIZE) * BOX_SIZE;
  const cells: number[] = [];
  for (let dr = 0; dr < BOX_SIZE; dr++) {
    for (let dc = 0; dc < BOX_SIZE; dc++) {
      cells.push((startRow + dr) * BOARD_SIZE + (startCol + dc));
    }
  }
  return cells;
});

const PEERS_TABLE: readonly (readonly number[])[] = Array.from({ length: CELL_COUNT }, (_, idx) => {
  const r = rowOf(idx);
  const c = colOf(idx);
  const b = boxOf(idx);
  const set = new Set<number>([
    ...ROW_INDICES[r]!,
    ...COL_INDICES[c]!,
    ...BOX_INDICES[b]!,
  ]);
  set.delete(idx);
  return Array.from(set).sort((a, bIdx) => a - bIdx);
});

export function getRowIndices(row: number): readonly number[] {
  return ROW_INDICES[row] ?? [];
}

export function getColIndices(col: number): readonly number[] {
  return COL_INDICES[col] ?? [];
}

export function getBoxIndices(box: number): readonly number[] {
  return BOX_INDICES[box] ?? [];
}

/** Returns the 20 peer indices sharing the same row, column, or 3x3 box. */
export function getPeers(index: number): readonly number[] {
  return PEERS_TABLE[index] ?? [];
}

export function arePeers(a: number, b: number): boolean {
  if (a === b || !isValidIndex(a) || !isValidIndex(b)) return false;
  return rowOf(a) === rowOf(b) || colOf(a) === colOf(b) || boxOf(a) === boxOf(b);
}

// --- Note bitmask utilities ---

export function digitBit(digit: Digit): number {
  return 1 << (digit - 1);
}

export function hasNote(mask: number, digit: Digit): boolean {
  return (mask & digitBit(digit)) !== 0;
}

export function addNote(mask: number, digit: Digit): number {
  return mask | digitBit(digit);
}

export function removeNote(mask: number, digit: Digit): number {
  return mask & ~digitBit(digit);
}

export function toggleNoteBit(mask: number, digit: Digit): number {
  return mask ^ digitBit(digit);
}

export function notesToDigits(mask: number): Digit[] {
  const digits: Digit[] = [];
  for (const d of DIGITS) {
    if ((mask & digitBit(d)) !== 0) {
      digits.push(d);
    }
  }
  return digits;
}

export function digitsToNotes(digits: readonly Digit[]): number {
  let mask = 0;
  for (const d of digits) {
    mask |= digitBit(d);
  }
  return mask;
}

// --- Board creation & serialization helpers ---

export function createEmptyBoard(): CellValue[] {
  return new Array<CellValue>(CELL_COUNT).fill(0);
}

export function createEmptyNotes(): number[] {
  return new Array<number>(CELL_COUNT).fill(0);
}

export function cloneBoard(board: readonly CellValue[]): CellValue[] {
  return board.slice();
}

export function countClues(board: readonly CellValue[]): number {
  let count = 0;
  for (let i = 0; i < CELL_COUNT; i++) {
    if ((board[i] ?? 0) !== 0) count++;
  }
  return count;
}

/**
 * Parses an 81-char Sudoku string ('0' or '.' for empty, '1'-'9' for digits).
 * Whitespace is ignored.
 */
export function boardFromString(input: string): CellValue[] {
  const cleaned = input.replace(/\s+/g, '');
  if (cleaned.length !== CELL_COUNT) {
    throw new Error(`Expected 81 cells, got ${cleaned.length}`);
  }
  const board: CellValue[] = new Array<CellValue>(CELL_COUNT);
  for (let i = 0; i < CELL_COUNT; i++) {
    const ch = cleaned[i]!;
    if (ch === '.' || ch === '0') {
      board[i] = 0;
    } else if (ch >= '1' && ch <= '9') {
      board[i] = Number(ch) as Digit;
    } else {
      throw new Error(`Invalid character '${ch}' at position ${i}`);
    }
  }
  return board;
}

export function boardToString(board: readonly CellValue[]): string {
  return board.map((v) => String(v)).join('');
}
