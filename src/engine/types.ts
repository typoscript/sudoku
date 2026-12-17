export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type CellValue = 0 | Digit;
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type GameStatus = 'playing' | 'won' | 'lost';

/** Random number generator returning a float in [0, 1). */
export type Rng = () => number;

/**
 * Snapshot stored in the Undo/Redo stacks.
 * Plain JSON-serializable arrays so GameState persists directly to localStorage.
 */
export interface HistoryEntry {
  readonly board: readonly CellValue[];
  /** Bitmask per cell: bit (digit - 1) set means digit is penciled in. */
  readonly notes: readonly number[];
}

export interface GeneratedPuzzle {
  readonly puzzle: CellValue[];
  readonly solution: Digit[];
  readonly difficulty: Difficulty;
  readonly clueCount: number;
}

export interface RelatedCells {
  readonly row: readonly number[];
  readonly col: readonly number[];
  readonly box: readonly number[];
  readonly peers: readonly number[];
}

export interface GameState {
  readonly id: string;
  readonly difficulty: Difficulty;
  readonly stage?: number;
  readonly puzzle: readonly CellValue[];
  readonly solution: readonly Digit[];
  readonly board: readonly CellValue[];
  /** 81-element bitmask array (bit 0 = digit 1 ... bit 8 = digit 9). */
  readonly notes: readonly number[];
  readonly mistakes: number;
  /** Maximum allowed mistakes before game over, or null for unlimited. */
  readonly maxMistakes: number | null;
  readonly elapsedSeconds: number;
  readonly status: GameStatus;
  readonly history: readonly HistoryEntry[];
  readonly future: readonly HistoryEntry[];
  readonly createdAt: number;
  readonly updatedAt: number;
}
