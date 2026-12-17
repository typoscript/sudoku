import type { Difficulty } from '../engine';

export type Locale = 'ko' | 'en';

export interface Messages {
  difficultyLabel: Record<Difficulty, string>;
  difficultySubLabel: Record<Difficulty, string>;
  difficultyClues: Record<Difficulty, string>;

  header: {
    difficultyPrefix: string;
    stagePrefix: (stage: number) => string;
    mistakes: string;
    switchToLight: string;
    switchToDark: string;
    lightMode: string;
    darkMode: string;
    newGame: string;
    restartGame: string;
    settingsAndStats: string;
    pauseGame: string;
    resumeGame: string;
  };

  board: {
    gridLabel: string;
    cellLabel: (row: number, col: number, value: number) => string;
  };

  toolbar: {
    ariaLabel: string;
    undo: string;
    redo: string;
    erase: string;
    notes: string;
  };

  numpad: {
    ariaLabel: string;
    digitAria: (digit: number, remaining: number) => string;
  };

  overlay: {
    pausedTitle: string;
    resume: string;
    wonTitle: string;
    wonSubtitle: (label: string) => string;
    timeMetric: string;
    mistakesMetric: string;
    nextStage: (stage: number) => string;
    startNewGame: string;
    chooseDifficultyOrStage: string;
    lostTitle: string;
    lostSubtitle: (maxMistakes: number | null) => string;
    retrySamePuzzle: string;
    chooseNewGame: string;
  };

  newGameModal: {
    title: string;
    close: string;
    tabFree: string;
    tabStage: (cleared: number, total: number) => string;
    wonCount: (count: number) => string;
    bestTime: (formatted: string) => string;
    nextChallenge: (stage: number, diffLabel: string) => string;
    restartCurrent: string;
  };

  settingsModal: {
    title: string;
    close: string;
    tabStats: string;
    tabSettings: string;
    totalWins: string;
    stagesCleared: string;
    best: string;
    avg: string;
    streak: (current: number, best: number) => string;
    languageTitle: string;
    themeTitle: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    mistakeLimitTitle: (limit: number) => string;
    mistakeLimitDesc: string;
    highlightSameTitle: string;
    highlightSameDesc: string;
    autoCleanNotesTitle: string;
    autoCleanNotesDesc: string;
    backupTitle: string;
    exportFile: string;
    copyClipboard: string;
    importFile: string;
    importPlaceholder: string;
    restoreFromText: string;
    feedbackDownloaded: string;
    feedbackCopied: string;
    feedbackCopyFailed: string;
    feedbackRestored: string;
  };

  importErrors: {
    invalidJson: string;
    invalidRoot: string;
    wrongApp: string;
    unsupportedVersion: (version: string) => string;
    invalidStructure: string;
    corruptedBoard: string;
    invalidStages: string;
    missingStats: string;
  };

  confirm: {
    restartCurrent: string;
  };
}
