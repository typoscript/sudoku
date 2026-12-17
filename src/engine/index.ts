export type {
  CellValue,
  Difficulty,
  Digit,
  GameState,
  GameStatus,
  GeneratedPuzzle,
  HistoryEntry,
  RelatedCells,
  Rng,
} from './types';

export { createSeededRng, shuffle } from './rng';

export {
  ALL_CANDIDATES_MASK,
  BOARD_SIZE,
  BOX_SIZE,
  CELL_COUNT,
  DIGITS,
  addNote,
  arePeers,
  boardFromString,
  boardToString,
  boxOf,
  cloneBoard,
  colOf,
  countClues,
  createEmptyBoard,
  createEmptyNotes,
  digitBit,
  digitsToNotes,
  getBoxIndices,
  getColIndices,
  getPeers,
  getRowIndices,
  hasNote,
  indexOf,
  isCellValue,
  isDigit,
  isValidIndex,
  notesToDigits,
  removeNote,
  rowOf,
  toggleNoteBit,
} from './board';

export {
  findConflicts,
  getRelatedCells,
  getRemainingDigitCounts,
  getSameDigitIndices,
  isBoardComplete,
  isBoardValid,
  isCellMistake,
  isValidPlacement,
} from './validator';

export {
  countSolutions,
  getCandidates,
  getCandidatesMask,
  hasUniqueSolution,
  solve,
  type SolveOptions,
} from './solver';

export {
  DIFFICULTY_CONFIG,
  difficultyForStage,
  generatePuzzle,
  generateSolvedBoard,
  generateStagePuzzle,
  type DifficultySpec,
  type GeneratePuzzleOptions,
} from './generator';

export {
  DEFAULT_MAX_MISTAKES,
  MAX_HISTORY,
  canRedo,
  canUndo,
  clearCell,
  createGame,
  createGameFromPuzzle,
  fillAutoNotes,
  isGivenCell,
  redo,
  restartGame,
  setCellValue,
  tickTimer,
  toggleCellNote,
  undo,
  type CreateGameFromPuzzleOptions,
  type CreateGameOptions,
  type MoveOptions,
} from './game';
