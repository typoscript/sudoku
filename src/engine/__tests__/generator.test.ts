import { describe, expect, it } from 'vitest';
import {
  DIFFICULTY_CONFIG,
  countClues,
  createSeededRng,
  difficultyForStage,
  generatePuzzle,
  generateSolvedBoard,
  generateStagePuzzle,
  hasUniqueSolution,
  isBoardComplete,
  solve,
  type Difficulty,
} from '../index';

describe('generator', () => {
  it('generates valid completed 9x9 Sudoku boards', () => {
    const rng = createSeededRng('solved-board-test');
    const boardA = generateSolvedBoard(rng);
    const boardB = generateSolvedBoard(rng);

    expect(isBoardComplete(boardA)).toBe(true);
    expect(isBoardComplete(boardB)).toBe(true);
    expect(boardA).not.toEqual(boardB);
  });

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

  it.each(difficulties)(
    'generates a guaranteed unique-solution %s puzzle within clue bounds',
    (difficulty) => {
      const generated = generatePuzzle(difficulty, { seed: `test-${difficulty}-1` });
      const spec = DIFFICULTY_CONFIG[difficulty];

      expect(generated.difficulty).toBe(difficulty);
      expect(generated.clueCount).toBe(countClues(generated.puzzle));
      expect(generated.clueCount).toBeGreaterThanOrEqual(spec.minClues);
      expect(generated.clueCount).toBeLessThanOrEqual(spec.maxClues);

      // Uniqueness guarantee
      expect(hasUniqueSolution(generated.puzzle)).toBe(true);

      // Solution validity and exact match
      expect(isBoardComplete(generated.solution)).toBe(true);
      const solved = solve(generated.puzzle);
      expect(solved).toEqual(generated.solution);

      // Every clue on the puzzle matches the solution
      for (let i = 0; i < 81; i++) {
        if (generated.puzzle[i] !== 0) {
          expect(generated.puzzle[i]).toBe(generated.solution[i]);
        }
      }
    },
  );

  it('produces identical puzzles for the same seed', () => {
    const a = generatePuzzle('medium', { seed: 12345 });
    const b = generatePuzzle('medium', { seed: 12345 });
    expect(a).toEqual(b);
  });

  it('generates deterministic stage puzzles with progressive difficulty', () => {
    expect(difficultyForStage(1)).toBe('easy');
    expect(difficultyForStage(11)).toBe('medium');
    expect(difficultyForStage(26)).toBe('hard');
    expect(difficultyForStage(46)).toBe('expert');

    const s1a = generateStagePuzzle(1);
    const s1b = generateStagePuzzle(1);
    const s2 = generateStagePuzzle(2);

    expect(s1a).toEqual(s1b);
    expect(s1a.puzzle).not.toEqual(s2.puzzle);
    expect(hasUniqueSolution(s1a.puzzle)).toBe(true);
    expect(() => generateStagePuzzle(0)).toThrow();
  });
});
