import {
  CELL_COUNT,
  cloneBoard,
  createEmptyNotes,
  getPeers,
  isDigit,
  isValidIndex,
  removeNote,
  toggleNoteBit,
} from './board';
import { generatePuzzle, generateStagePuzzle } from './generator';
import { getCandidatesMask } from './solver';
import type {
  CellValue,
  Difficulty,
  Digit,
  GameState,
  GameStatus,
  HistoryEntry,
  Rng,
} from './types';
import { isBoardComplete, isValidPlacement } from './validator';

export interface CreateGameOptions {
  difficulty: Difficulty;
  seed?: number | string;
  rng?: Rng;
  stage?: number;
  maxMistakes?: number | null;
  id?: string;
  now?: number;
}

export interface CreateGameFromPuzzleOptions {
  difficulty: Difficulty;
  stage?: number;
  maxMistakes?: number | null;
  id?: string;
  now?: number;
}

export interface MoveOptions {
  /** Automatically remove placed digit from peer cells' pencil notes (default: true). */
  autoCleanNotes?: boolean;
  now?: number;
}

export const MAX_HISTORY = 250;

function makeGameId(difficulty: Difficulty, now: number, stage?: number): string {
  if (stage !== undefined) {
    return `stage-${stage}-${now}`;
  }
  const rand = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, '0');
  return `${difficulty}-${now}-${rand}`;
}

function createSnapshot(state: GameState): HistoryEntry {
  return {
    board: state.board.slice(),
    notes: state.notes.slice(),
  };
}

function appendHistory(
  history: readonly HistoryEntry[],
  snapshot: HistoryEntry,
): HistoryEntry[] {
  const next = [...history, snapshot];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

export function isGivenCell(state: GameState, index: number): boolean {
  return isValidIndex(index) && (state.puzzle[index] ?? 0) !== 0;
}

export function canUndo(state: GameState): boolean {
  return state.status === 'playing' && state.history.length > 0;
}

export function canRedo(state: GameState): boolean {
  return state.status === 'playing' && state.future.length > 0;
}

export function createGameFromPuzzle(
  puzzle: readonly CellValue[],
  solution: readonly Digit[],
  options: CreateGameFromPuzzleOptions,
): GameState {
  if (puzzle.length !== CELL_COUNT || solution.length !== CELL_COUNT) {
    throw new Error('Puzzle and solution must both have 81 cells');
  }
  const now = options.now ?? Date.now();
  return {
    id: options.id ?? makeGameId(options.difficulty, now, options.stage),
    difficulty: options.difficulty,
    ...(options.stage !== undefined ? { stage: options.stage } : {}),
    puzzle: puzzle.slice(),
    solution: solution.slice(),
    board: puzzle.slice(),
    notes: createEmptyNotes(),
    mistakes: 0,
    maxMistakes: options.maxMistakes === undefined ? 3 : options.maxMistakes,
    elapsedSeconds: 0,
    status: 'playing',
    history: [],
    future: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createGame(options: CreateGameOptions): GameState {
  const generated =
    options.stage !== undefined
      ? generateStagePuzzle(options.stage)
      : generatePuzzle(options.difficulty, {
          rng: options.rng,
          seed: options.seed,
        });

  return createGameFromPuzzle(generated.puzzle, generated.solution, {
    difficulty: generated.difficulty,
    stage: options.stage,
    maxMistakes: options.maxMistakes,
    id: options.id,
    now: options.now,
  });
}

/**
 * Places a digit (1..9) into an editable cell.
 * Tracks mistakes against the unique solution, cleans peer notes when valid,
 * updates Undo/Redo stacks, and checks win/loss status.
 */
export function setCellValue(
  state: GameState,
  index: number,
  digit: Digit,
  options: MoveOptions = {},
): GameState {
  if (state.status !== 'playing') return state;
  if (!isValidIndex(index) || !isDigit(digit)) return state;
  if (isGivenCell(state, index)) return state;
  if (state.board[index] === digit) return state;

  const autoCleanNotes = options.autoCleanNotes ?? true;
  const now = options.now ?? Date.now();

  const nextBoard = cloneBoard(state.board);
  const nextNotes = state.notes.slice();

  const isPlacementLegal = isValidPlacement(state.board, index, digit);
  nextBoard[index] = digit;
  nextNotes[index] = 0;

  if (autoCleanNotes && isPlacementLegal) {
    const peers = getPeers(index);
    for (let i = 0; i < peers.length; i++) {
      const p = peers[i]!;
      nextNotes[p] = removeNote(nextNotes[p]!, digit);
    }
  }

  const isMistake = digit !== state.solution[index];
  const nextMistakes = isMistake ? state.mistakes + 1 : state.mistakes;

  let nextStatus: GameStatus = state.status;
  if (state.maxMistakes !== null && nextMistakes >= state.maxMistakes) {
    nextStatus = 'lost';
  } else if (isBoardComplete(nextBoard)) {
    nextStatus = 'won';
  }

  return {
    ...state,
    board: nextBoard,
    notes: nextNotes,
    mistakes: nextMistakes,
    status: nextStatus,
    history: appendHistory(state.history, createSnapshot(state)),
    future: [],
    updatedAt: now,
  };
}

/**
 * Clears the placed digit in a cell, or clears its pencil notes if already empty.
 */
export function clearCell(
  state: GameState,
  index: number,
  options: { now?: number } = {},
): GameState {
  if (state.status !== 'playing') return state;
  if (!isValidIndex(index) || isGivenCell(state, index)) return state;

  const currentVal = state.board[index] ?? 0;
  const currentNotes = state.notes[index] ?? 0;
  if (currentVal === 0 && currentNotes === 0) return state;

  const nextBoard = cloneBoard(state.board);
  const nextNotes = state.notes.slice();

  if (currentVal !== 0) {
    nextBoard[index] = 0;
  } else {
    nextNotes[index] = 0;
  }

  return {
    ...state,
    board: nextBoard,
    notes: nextNotes,
    history: appendHistory(state.history, createSnapshot(state)),
    future: [],
    updatedAt: options.now ?? Date.now(),
  };
}

/**
 * Toggles a pencil note digit in an empty editable cell.
 */
export function toggleCellNote(
  state: GameState,
  index: number,
  digit: Digit,
  options: { now?: number } = {},
): GameState {
  if (state.status !== 'playing') return state;
  if (!isValidIndex(index) || !isDigit(digit)) return state;
  if (isGivenCell(state, index)) return state;
  if ((state.board[index] ?? 0) !== 0) return state;

  const nextNotes = state.notes.slice();
  nextNotes[index] = toggleNoteBit(nextNotes[index]!, digit);

  return {
    ...state,
    notes: nextNotes,
    history: appendHistory(state.history, createSnapshot(state)),
    future: [],
    updatedAt: options.now ?? Date.now(),
  };
}

/**
 * Populates candidate pencil notes for all empty cells based on the current board.
 */
export function fillAutoNotes(
  state: GameState,
  options: { now?: number } = {},
): GameState {
  if (state.status !== 'playing') return state;

  const nextNotes = state.notes.slice();
  let changed = false;
  for (let i = 0; i < CELL_COUNT; i++) {
    if ((state.board[i] ?? 0) === 0) {
      const mask = getCandidatesMask(state.board, i);
      if (nextNotes[i] !== mask) {
        nextNotes[i] = mask;
        changed = true;
      }
    }
  }

  if (!changed) return state;

  return {
    ...state,
    notes: nextNotes,
    history: appendHistory(state.history, createSnapshot(state)),
    future: [],
    updatedAt: options.now ?? Date.now(),
  };
}

/**
 * Reverts the board and notes to the previous snapshot.
 * Note: Mistake count is preserved intentionally per standard Sudoku rules.
 */
export function undo(state: GameState, options: { now?: number } = {}): GameState {
  if (!canUndo(state)) return state;

  const prev = state.history[state.history.length - 1]!;
  return {
    ...state,
    board: prev.board.slice(),
    notes: prev.notes.slice(),
    history: state.history.slice(0, -1),
    future: [...state.future, createSnapshot(state)],
    updatedAt: options.now ?? Date.now(),
  };
}

/**
 * Re-applies the most recently undone snapshot.
 */
export function redo(state: GameState, options: { now?: number } = {}): GameState {
  if (!canRedo(state)) return state;

  const next = state.future[state.future.length - 1]!;
  return {
    ...state,
    board: next.board.slice(),
    notes: next.notes.slice(),
    history: appendHistory(state.history, createSnapshot(state)),
    future: state.future.slice(0, -1),
    updatedAt: options.now ?? Date.now(),
  };
}

/**
 * Reveals the solution digit at `index` (or the first empty/incorrect cell if omitted).
 */
export function applyHint(
  state: GameState,
  index?: number,
  options: MoveOptions = {},
): GameState {
  if (state.status !== 'playing') return state;

  let targetIndex = index;
  if (
    targetIndex === undefined ||
    !isValidIndex(targetIndex) ||
    state.board[targetIndex] === state.solution[targetIndex]
  ) {
    targetIndex = -1;
    for (let i = 0; i < CELL_COUNT; i++) {
      if (state.board[i] !== state.solution[i]) {
        targetIndex = i;
        break;
      }
    }
  }

  if (targetIndex === -1) return state;
  return setCellValue(state, targetIndex, state.solution[targetIndex]!, options);
}

/**
 * Resets the current puzzle back to its initial state.
 */
export function restartGame(
  state: GameState,
  options: { now?: number } = {},
): GameState {
  const now = options.now ?? Date.now();
  return {
    ...state,
    board: state.puzzle.slice(),
    notes: createEmptyNotes(),
    mistakes: 0,
    elapsedSeconds: 0,
    status: 'playing',
    history: [],
    future: [],
    updatedAt: now,
  };
}

/**
 * Advances elapsed time while the game is actively being played.
 */
export function tickTimer(state: GameState, deltaSeconds = 1): GameState {
  if (state.status !== 'playing' || deltaSeconds <= 0) return state;
  return {
    ...state,
    elapsedSeconds: state.elapsedSeconds + deltaSeconds,
  };
}
