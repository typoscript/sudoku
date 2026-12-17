import { useMemo } from 'react';
import {
  CELL_COUNT,
  DIGITS,
  colOf,
  findConflicts,
  getRelatedCells,
  hasNote,
  isCellMistake,
  isGivenCell,
  rowOf,
  type CellValue,
  type GameState,
} from '../engine';
import { useI18n } from '../i18n';

interface SudokuBoardProps {
  game: GameState;
  selectedIndex: number | null;
  highlightSameDigit: boolean;
  isPaused: boolean;
  onSelectCell: (index: number) => void;
}

export function SudokuBoard({
  game,
  selectedIndex,
  highlightSameDigit,
  isPaused,
  onSelectCell,
}: SudokuBoardProps) {
  const { t } = useI18n();
  const peerSet = useMemo(() => {
    if (selectedIndex === null) return new Set<number>();
    return new Set(getRelatedCells(selectedIndex).peers);
  }, [selectedIndex]);

  const conflicts = useMemo(() => findConflicts(game.board), [game.board]);

  const selectedDigit: CellValue =
    selectedIndex !== null ? (game.board[selectedIndex] ?? 0) : 0;

  return (
    <div className="board-container">
      <div
        className={`sudoku-board ${isPaused ? 'sudoku-board--paused' : ''}`}
        role="grid"
        aria-label={t.board.gridLabel}
      >
        {Array.from({ length: CELL_COUNT }, (_, idx) => {
          const r = rowOf(idx);
          const c = colOf(idx);
          const val = game.board[idx] ?? 0;
          const noteMask = game.notes[idx] ?? 0;
          const given = isGivenCell(game, idx);
          const isSelected = selectedIndex === idx;
          const isPeer = !isSelected && peerSet.has(idx);
          const isSameDigit =
            highlightSameDigit &&
            selectedDigit !== 0 &&
            val === selectedDigit &&
            !isSelected;
          const isMistake =
            !given && (isCellMistake(game.board, game.solution, idx) || conflicts.has(idx));
          const isConflictGiven = given && conflicts.has(idx);

          const classes = ['cell'];
          if (c === 2 || c === 5) classes.push('cell--box-right');
          if (r === 2 || r === 5) classes.push('cell--box-bottom');
          if (isSelected) classes.push('cell--selected');
          else if (isSameDigit) classes.push('cell--same-digit');
          else if (isPeer) classes.push('cell--peer');

          if (given) classes.push('cell--given');
          else if (val !== 0) classes.push('cell--user');

          if (isMistake) classes.push('cell--mistake');
          else if (isConflictGiven) classes.push('cell--conflict');

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              aria-label={t.board.cellLabel(r + 1, c + 1, val)}
              aria-selected={isSelected}
              className={classes.join(' ')}
              onClick={() => onSelectCell(idx)}
            >
              {!isPaused && val !== 0 && (
                <span className="cell-value">{val}</span>
              )}
              {!isPaused && val === 0 && noteMask !== 0 && (
                <span className="notes-grid" aria-hidden="true">
                  {DIGITS.map((d) => {
                    const active = hasNote(noteMask, d);
                    const highlightNote =
                      active && highlightSameDigit && selectedDigit === d;
                    return (
                      <span
                        key={d}
                        className={`note-digit ${highlightNote ? 'note-digit--match' : ''}`}
                      >
                        {active ? d : ''}
                      </span>
                    );
                  })}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
