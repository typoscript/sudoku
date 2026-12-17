import { describe, expect, it } from 'vitest';
import {
  boardFromString,
  findConflicts,
  getRelatedCells,
  getRemainingDigitCounts,
  getSameDigitIndices,
  isBoardComplete,
  isBoardValid,
  isCellMistake,
  isValidPlacement,
  type Digit,
} from '../index';

const VALID_PARTIAL =
  '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const VALID_COMPLETE =
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

describe('validator', () => {
  it('validates individual placements against row, col, and box peers', () => {
    const board = boardFromString(VALID_PARTIAL);
    expect(isValidPlacement(board, 2, 4)).toBe(true);
    expect(isValidPlacement(board, 2, 5)).toBe(false); // same row + box
    expect(isValidPlacement(board, 2, 8)).toBe(false); // same col + box
    expect(isValidPlacement(board, 2, 7)).toBe(false); // same row
  });

  it('finds all conflicting cell indices', () => {
    const board = boardFromString(VALID_PARTIAL);
    expect(isBoardValid(board)).toBe(true);
    expect(findConflicts(board).size).toBe(0);

    // Introduce duplicate 5 in row 0 (cell 0 already has 5)
    board[2] = 5;
    const conflicts = findConflicts(board);
    expect(conflicts.has(0)).toBe(true);
    expect(conflicts.has(2)).toBe(true);
    expect(isBoardValid(board)).toBe(false);
  });

  it('distinguishes partial valid boards from complete solved boards', () => {
    const partial = boardFromString(VALID_PARTIAL);
    const complete = boardFromString(VALID_COMPLETE);

    expect(isBoardValid(partial)).toBe(true);
    expect(isBoardComplete(partial)).toBe(false);
    expect(isBoardComplete(complete)).toBe(true);
  });

  it('detects mistakes against the unique solution', () => {
    const board = boardFromString(VALID_PARTIAL);
    const solution = boardFromString(VALID_COMPLETE) as Digit[];

    expect(isCellMistake(board, solution, 2)).toBe(false); // empty
    board[2] = 1; // valid placement, but wrong compared to unique solution (4)
    expect(isCellMistake(board, solution, 2)).toBe(true);
    board[2] = 4;
    expect(isCellMistake(board, solution, 2)).toBe(false);
  });

  it('computes related cells, same-digit highlights, and remaining digit counts', () => {
    const related = getRelatedCells(0);
    expect(related.row).toHaveLength(9);
    expect(related.col).toHaveLength(9);
    expect(related.box).toHaveLength(9);
    expect(related.peers).toHaveLength(20);

    const complete = boardFromString(VALID_COMPLETE);
    const ones = getSameDigitIndices(complete, 1);
    expect(ones).toHaveLength(9);

    const remainingComplete = getRemainingDigitCounts(complete);
    expect(Object.values(remainingComplete)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);

    const partial = boardFromString(VALID_PARTIAL);
    const remainingPartial = getRemainingDigitCounts(partial);
    expect(remainingPartial[5]).toBe(9 - getSameDigitIndices(partial, 5).length);

    // Mistaken digits are ignored when `solution` is supplied
    const solution = boardFromString(VALID_COMPLETE) as Digit[];
    const withMistake = partial.slice();
    withMistake[2] = 1; // solution[2] is 4, so 1 is a mistake
    const remainingAccurate = getRemainingDigitCounts(withMistake, solution);
    expect(remainingAccurate[1]).toBe(getRemainingDigitCounts(partial, solution)[1]);
  });
});
