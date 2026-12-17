import { describe, expect, it } from 'vitest';
import {
  boardFromString,
  boardToString,
  countSolutions,
  createEmptyBoard,
  getCandidates,
  hasUniqueSolution,
  isBoardComplete,
  solve,
} from '../index';

const CLASSIC_PUZZLE =
  '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const CLASSIC_SOLUTION =
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179';

// Arto Inkala's famous "world's hardest Sudoku" (unique solution)
const HARDEST_PUZZLE =
  '800000000003600000070090200050007000000045700000100030001000068008500010090000400';

describe('solver', () => {
  it('solves a classic Sudoku puzzle accurately', () => {
    const board = boardFromString(CLASSIC_PUZZLE);
    const solution = solve(board);
    expect(solution).not.toBeNull();
    expect(boardToString(solution!)).toBe(CLASSIC_SOLUTION);
    expect(isBoardComplete(solution!)).toBe(true);
  });

  it('solves an ultra-hard 21-clue puzzle and verifies uniqueness', () => {
    const board = boardFromString(HARDEST_PUZZLE);
    const solution = solve(board);
    expect(solution).not.toBeNull();
    expect(isBoardComplete(solution!)).toBe(true);
    expect(hasUniqueSolution(board)).toBe(true);
  });

  it('returns null and 0 solutions for contradictory boards', () => {
    const invalid = boardFromString(CLASSIC_PUZZLE);
    invalid[2] = 5; // Duplicate 5 in row 0
    expect(solve(invalid)).toBeNull();
    expect(countSolutions(invalid, 2)).toBe(0);
    expect(hasUniqueSolution(invalid)).toBe(false);
  });

  it('detects boards with multiple solutions and stops at limit', () => {
    const empty = createEmptyBoard();
    expect(countSolutions(empty, 2)).toBe(2);
    expect(hasUniqueSolution(empty)).toBe(false);

    // Classic puzzle missing two clues from a deadly pattern has >1 solutions
    const ambiguous = boardFromString(CLASSIC_SOLUTION);
    ambiguous[0] = 0;
    ambiguous[1] = 0;
    ambiguous[9] = 0;
    ambiguous[10] = 0;
    // Empty row/col swap on a 4-cell rectangle with 2 values might or might not be unique;
    // Removing an entire row definitely produces multiple solutions
    for (let c = 0; c < 9; c++) ambiguous[c] = 0;
    for (let c = 9; c < 18; c++) ambiguous[c] = 0;
    expect(countSolutions(ambiguous, 2)).toBe(2);
    expect(hasUniqueSolution(ambiguous)).toBe(false);
  });

  it('computes legal candidates for an empty cell', () => {
    const board = boardFromString(CLASSIC_PUZZLE);
    // Row 0 has {5,3,7}, Col 2 has {8}, Box 0 has {5,3,6,9,8} -> candidates at (0,2) = {1,2,4}
    expect(getCandidates(board, 2)).toEqual([1, 2, 4]);
    // Filled cell has no candidates
    expect(getCandidates(board, 0)).toEqual([]);
  });
});
