import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MAX_MISTAKES,
  MAX_HISTORY,
  boardFromString,
  canRedo,
  canUndo,
  clearCell,
  createGame,
  createGameFromPuzzle,
  hasNote,
  isGivenCell,
  notesToDigits,
  redo,
  restartGame,
  setCellValue,
  tickTimer,
  toggleCellNote,
  undo,
  type CellValue,
  type Digit,
  type GameState,
} from '../index';

const CLASSIC_PUZZLE =
  '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const CLASSIC_SOLUTION =
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

function makeClassicGame(maxMistakes: number | null = DEFAULT_MAX_MISTAKES): GameState {
  return createGameFromPuzzle(
    boardFromString(CLASSIC_PUZZLE),
    boardFromString(CLASSIC_SOLUTION) as Digit[],
    { difficulty: 'easy', maxMistakes, id: 'test-game', now: 1000 },
  );
}

describe('game state manager', () => {
  it('protects given clues from modification or clearing', () => {
    const game = makeClassicGame();
    expect(isGivenCell(game, 0)).toBe(true);
    expect(isGivenCell(game, 2)).toBe(false);

    expect(setCellValue(game, 0, 9)).toBe(game);
    expect(clearCell(game, 0)).toBe(game);
    expect(toggleCellNote(game, 0, 4)).toBe(game);
  });

  it('places digits immutably, auto-cleans peer notes, and supports undo/redo', () => {
    let state = makeClassicGame();
    const initialBoard = state.board.slice();

    // Add note '4' to cells 2 (row 0, col 2) and 3 (row 0, col 3) and 11 (row 1, col 2)
    state = toggleCellNote(state, 2, 4);
    state = toggleCellNote(state, 3, 4);
    state = toggleCellNote(state, 3, 6);
    state = toggleCellNote(state, 11, 4);

    expect(hasNote(state.notes[3]!, 4)).toBe(true);
    expect(hasNote(state.notes[11]!, 4)).toBe(true);

    // Place 4 at cell 2 -> clears own notes and removes 4 from peers (3 and 11)
    const afterPlace = setCellValue(state, 2, 4);
    expect(afterPlace.board[2]).toBe(4);
    expect(afterPlace.notes[2]).toBe(0);
    expect(hasNote(afterPlace.notes[3]!, 4)).toBe(false);
    expect(hasNote(afterPlace.notes[3]!, 6)).toBe(true);
    expect(hasNote(afterPlace.notes[11]!, 4)).toBe(false);
    expect(afterPlace.mistakes).toBe(0);

    // Original state remained untouched (immutability)
    expect(state.board[2]).toBe(0);
    expect(hasNote(state.notes[3]!, 4)).toBe(true);

    // Undo restores both board AND cleaned peer notes
    expect(canUndo(afterPlace)).toBe(true);
    expect(canRedo(afterPlace)).toBe(false);

    const afterUndo = undo(afterPlace);
    expect(afterUndo.board[2]).toBe(0);
    expect(hasNote(afterUndo.notes[2]!, 4)).toBe(true);
    expect(hasNote(afterUndo.notes[3]!, 4)).toBe(true);
    expect(hasNote(afterUndo.notes[11]!, 4)).toBe(true);
    expect(canRedo(afterUndo)).toBe(true);

    // Redo re-applies the placement
    const afterRedo = redo(afterUndo);
    expect(afterRedo.board[2]).toBe(4);
    expect(hasNote(afterRedo.notes[3]!, 4)).toBe(false);

    // Making a new move after undo clears the redo stack
    const branched = toggleCellNote(afterUndo, 2, 1);
    expect(canRedo(branched)).toBe(false);
    expect(state.puzzle).toEqual(initialBoard);
  });

  it('counts mistakes only on row, column, or 3x3 box conflicts and transitions to lost on reaching limit', () => {
    let state = makeClassicGame();
    expect(state.maxMistakes).toBe(5);

    state = makeClassicGame(2);

    // Digit 1 at cell 2 differs from solution (4), but has no row/col/box conflict -> not a mistake
    state = setCellValue(state, 2, 1);
    expect(state.mistakes).toBe(0);
    expect(state.status).toBe('playing');

    // Placing 1 at cell 3 (same row as user-placed 1 at cell 2) conflicts -> mistake #1
    state = setCellValue(state, 3, 1);
    expect(state.mistakes).toBe(1);
    expect(state.status).toBe('playing');

    // Undo removes the conflicting digit from board, but keeps mistake count = 1
    state = undo(state);
    expect(state.board[3]).toBe(0);
    expect(state.mistakes).toBe(1);

    // Placing 5 at cell 2 conflicts with given 5 at cell 0 (same row/box) -> mistake #2 -> game lost
    state = setCellValue(state, 2, 5);
    expect(state.mistakes).toBe(2);
    expect(state.status).toBe('lost');
    expect(canUndo(state)).toBe(false);
    expect(setCellValue(state, 3, 6)).toBe(state);
  });

  it('supports unlimited mistakes when maxMistakes is null', () => {
    let state = makeClassicGame(null);
    // All four placements conflict with existing peers of cell 2 (row 0 / col 2 / box 0)
    state = setCellValue(state, 2, 5); // row 0 + box 0
    state = setCellValue(state, 2, 7); // row 0
    state = setCellValue(state, 2, 8); // col 2 + box 0
    state = setCellValue(state, 2, 9); // box 0
    expect(state.mistakes).toBe(4);
    expect(state.status).toBe('playing');
  });

  it('clears digits first and notes on second clear, ignoring filled cells for notes', () => {
    let state = makeClassicGame();
    state = toggleCellNote(state, 2, 1);
    state = toggleCellNote(state, 2, 4);
    expect(notesToDigits(state.notes[2]!)).toEqual([1, 4]);

    // Clearing empty cell with notes clears notes
    state = clearCell(state, 2);
    expect(state.notes[2]).toBe(0);
    // Clearing again is a no-op
    expect(clearCell(state, 2)).toBe(state);

    // Place digit then try toggling note (ignored because cell is filled)
    state = setCellValue(state, 2, 4);
    expect(toggleCellNote(state, 2, 1)).toBe(state);

    // Clearing filled cell removes digit
    state = clearCell(state, 2);
    expect(state.board[2]).toBe(0);
  });

  it('detects win condition and supports restartGame and tickTimer', () => {
    const solution = boardFromString(CLASSIC_SOLUTION) as Digit[];
    const almostSolved: CellValue[] = solution.slice();
    almostSolved[80] = 0;

    const state = createGameFromPuzzle(almostSolved, solution, {
      difficulty: 'easy',
      now: 1000,
    });

    const wonByMove = setCellValue(state, 80, solution[80]!);
    expect(wonByMove.status).toBe('won');
    expect(tickTimer(wonByMove, 5).elapsedSeconds).toBe(0);

    const playingWithTime = tickTimer(state, 12);
    expect(playingWithTime.elapsedSeconds).toBe(12);

    const restarted = restartGame(wonByMove, { now: 2000 });
    expect(restarted.status).toBe('playing');
    expect(restarted.board[80]).toBe(0);
    expect(restarted.history).toHaveLength(0);
    expect(restarted.elapsedSeconds).toBe(0);
  });

  it('creates games cleanly via createGame and round-trips through JSON', () => {
    let state = createGame({ difficulty: 'medium', seed: 'json-test', now: 5000 });
    const emptyIdx = state.puzzle.findIndex((v) => v === 0);
    state = toggleCellNote(state, emptyIdx, state.solution[emptyIdx]!);
    state = setCellValue(state, emptyIdx, state.solution[emptyIdx]!);
    state = tickTimer(state, 30);

    const serialized = JSON.stringify(state);
    const restored = JSON.parse(serialized) as GameState;
    expect(restored).toEqual(state);
    expect(canUndo(restored)).toBe(true);
  });

  it('caps undo history length at MAX_HISTORY', () => {
    let state = makeClassicGame();
    for (let i = 0; i < MAX_HISTORY + 15; i++) {
      state = toggleCellNote(state, 2, 1);
    }
    expect(state.history).toHaveLength(MAX_HISTORY);
  });
});
