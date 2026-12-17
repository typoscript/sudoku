import type { Messages } from './types';

export const en: Messages = {
  difficultyLabel: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    expert: 'Expert',
  },
  difficultySubLabel: {
    easy: 'Beginner',
    medium: 'Standard',
    hard: 'Challenging',
    expert: 'Master',
  },
  difficultyClues: {
    easy: '38–42 clues',
    medium: '32–35 clues',
    hard: '27–30 clues',
    expert: '22–26 clues',
  },

  header: {
    difficultyPrefix: 'Level',
    stagePrefix: (stage) => `Stage ${stage}`,
    mistakes: 'Mistakes',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
    newGame: 'New game',
    restartGame: 'Restart current game',
    settingsAndStats: 'Stats & settings',
    pauseGame: 'Pause game',
    resumeGame: 'Resume game',
  },

  board: {
    gridLabel: '9x9 Sudoku board',
    cellLabel: (row, col, value) =>
      `Row ${row} Column ${col} ${value === 0 ? 'empty' : `digit ${value}`}`,
  },

  toolbar: {
    ariaLabel: 'Game controls',
    undo: 'Undo',
    redo: 'Redo',
    erase: 'Erase',
    notes: 'Notes',
  },

  numpad: {
    ariaLabel: 'Number pad',
    digitAria: (digit, remaining) => `Digit ${digit} (${remaining} left)`,
  },

  overlay: {
    pausedTitle: 'Paused',
    resume: 'Resume',
    wonTitle: 'Solved!',
    wonSubtitle: (label) => `You completed the ${label} puzzle.`,
    timeMetric: 'Time',
    mistakesMetric: 'Mistakes',
    nextStage: (stage) => `Next Stage (Stage ${stage})`,
    startNewGame: 'New Game',
    chooseDifficultyOrStage: 'Choose Level / Stage',
    lostTitle: 'Game Over',
    lostSubtitle: (maxMistakes) => `You reached the ${maxMistakes}-mistake limit.`,
    retrySamePuzzle: 'Retry Same Puzzle',
    chooseNewGame: 'Choose New Game',
  },

  newGameModal: {
    title: 'New Game',
    close: 'Close',
    tabFree: 'Difficulty',
    tabStage: (cleared, total) => `Stages (${cleared}/${total})`,
    wonCount: (count) => `${count} won`,
    bestTime: (formatted) => `Best ${formatted}`,
    nextChallenge: (stage, diffLabel) => `Next: Stage ${stage} (${diffLabel})`,
    restartCurrent: 'Restart Current Puzzle',
  },

  settingsModal: {
    title: 'Stats & Settings',
    close: 'Close',
    tabStats: 'Stats',
    tabSettings: 'Settings · Backup',
    totalWins: 'Total Wins',
    stagesCleared: 'Stages Cleared',
    best: 'Best',
    avg: 'Avg',
    streak: (current, best) => `Streak ${current} (Best ${best})`,
    languageTitle: 'Language / 언어',
    themeTitle: 'Appearance',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    mistakeLimitTitle: (limit) => `${limit}-Mistake Limit`,
    mistakeLimitDesc: 'Turn off to count mistakes without game over',
    highlightSameTitle: 'Highlight Matching Digits',
    highlightSameDesc: 'Highlight cells and notes matching the selected digit',
    autoCleanNotesTitle: 'Auto-Clean Notes',
    autoCleanNotesDesc: 'Remove peer notes automatically when placing a digit',
    backupTitle: 'Backup & Restore (JSON)',
    exportFile: 'Export JSON File',
    copyClipboard: 'Copy JSON',
    importFile: 'Import JSON File',
    importPlaceholder: 'Or paste exported backup JSON here',
    restoreFromText: 'Restore from Text',
    feedbackDownloaded: 'Backup JSON file downloaded.',
    feedbackCopied: 'Backup JSON copied to clipboard.',
    feedbackCopyFailed: 'Failed to copy to clipboard. Please use file export.',
    feedbackRestored: 'Backup data restored successfully.',
  },

  importErrors: {
    invalidJson: 'Invalid JSON format.',
    invalidRoot: 'Top-level JSON value must be an object.',
    wrongApp: 'This is not a Sudoku PWA backup file.',
    unsupportedVersion: (version) => `Unsupported backup version: ${version}`,
    invalidStructure: 'Invalid Sudoku data structure.',
    corruptedBoard: 'Saved active board data is corrupted.',
    invalidStages: 'Cleared stages list is invalid.',
    missingStats: 'Statistics data is missing or invalid.',
  },

  confirm: {
    restartCurrent: 'Restart the current puzzle from the beginning?',
  },
};
