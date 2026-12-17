import {
  CELL_COUNT,
  DEFAULT_MAX_MISTAKES,
  isCellValue,
  isDigit,
  type Difficulty,
  type GameState,
  type GameStatus,
  type HistoryEntry,
} from '../engine';
import {
  detectDefaultLocale,
  getMessages,
  isLocale,
  type Locale,
} from '../i18n/messages';
import type {
  DifficultyStats,
  GameStats,
  PersistedData,
  ThemeMode,
  UserSettings,
} from './types';

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const STATUSES: readonly GameStatus[] = ['playing', 'won', 'lost'];
const THEMES: readonly ThemeMode[] = ['system', 'light', 'dark'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isBoardArray(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length === CELL_COUNT &&
    value.every((cell) => typeof cell === 'number' && isCellValue(cell))
  );
}

function isSolutionArray(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length === CELL_COUNT &&
    value.every((cell) => typeof cell === 'number' && isDigit(cell))
  );
}

function isNotesArray(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length === CELL_COUNT &&
    value.every(
      (mask) =>
        typeof mask === 'number' &&
        Number.isInteger(mask) &&
        mask >= 0 &&
        mask <= 0x1ff,
    )
  );
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!isRecord(value)) return false;
  return isBoardArray(value.board) && isNotesArray(value.notes);
}

export function isValidGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || value.id.length === 0) return false;
  if (typeof value.difficulty !== 'string' || !DIFFICULTIES.includes(value.difficulty as Difficulty)) {
    return false;
  }
  if (value.stage !== undefined && (!isNonNegativeInt(value.stage) || value.stage < 1)) {
    return false;
  }
  if (!isBoardArray(value.puzzle)) return false;
  if (!isSolutionArray(value.solution)) return false;
  if (!isBoardArray(value.board)) return false;
  if (!isNotesArray(value.notes)) return false;
  if (!isNonNegativeInt(value.mistakes)) return false;
  if (
    value.maxMistakes !== null &&
    (!isNonNegativeInt(value.maxMistakes) || value.maxMistakes < 1)
  ) {
    return false;
  }
  if (!isNonNegativeInt(value.elapsedSeconds)) return false;
  if (typeof value.status !== 'string' || !STATUSES.includes(value.status as GameStatus)) {
    return false;
  }
  if (!Array.isArray(value.history) || !value.history.every(isHistoryEntry)) {
    return false;
  }
  if (!Array.isArray(value.future) || !value.future.every(isHistoryEntry)) {
    return false;
  }
  if (typeof value.createdAt !== 'number' || typeof value.updatedAt !== 'number') {
    return false;
  }
  return true;
}

export function createEmptyDifficultyStats(): DifficultyStats {
  return {
    played: 0,
    won: 0,
    bestTimeSeconds: null,
    totalTimeSeconds: 0,
    currentStreak: 0,
    bestStreak: 0,
  };
}

export function createDefaultStats(): GameStats {
  return {
    easy: createEmptyDifficultyStats(),
    medium: createEmptyDifficultyStats(),
    hard: createEmptyDifficultyStats(),
    expert: createEmptyDifficultyStats(),
  };
}

export function createDefaultSettings(): UserSettings {
  return {
    maxMistakes: DEFAULT_MAX_MISTAKES,
    highlightSameDigit: true,
    autoCleanNotes: true,
    theme: 'system',
    locale: detectDefaultLocale(),
  };
}

export function createDefaultPersistedData(now = Date.now()): PersistedData {
  return {
    version: 1,
    activeGame: null,
    clearedStages: [],
    stats: createDefaultStats(),
    settings: createDefaultSettings(),
    updatedAt: now,
  };
}

function sanitizeDifficultyStats(raw: unknown): DifficultyStats {
  const base = createEmptyDifficultyStats();
  if (!isRecord(raw)) return base;
  return {
    played: isNonNegativeInt(raw.played) ? raw.played : 0,
    won: isNonNegativeInt(raw.won) ? raw.won : 0,
    bestTimeSeconds:
      raw.bestTimeSeconds === null
        ? null
        : isNonNegativeInt(raw.bestTimeSeconds)
          ? raw.bestTimeSeconds
          : null,
    totalTimeSeconds: isNonNegativeInt(raw.totalTimeSeconds) ? raw.totalTimeSeconds : 0,
    currentStreak: isNonNegativeInt(raw.currentStreak) ? raw.currentStreak : 0,
    bestStreak: isNonNegativeInt(raw.bestStreak) ? raw.bestStreak : 0,
  };
}

function sanitizeClearedStages(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 1) {
      valid.add(item);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

function sanitizeSettings(raw: unknown): UserSettings {
  const defaults = createDefaultSettings();
  if (!isRecord(raw)) return defaults;
  const maxMistakes =
    raw.maxMistakes === null
      ? null
      : isNonNegativeInt(raw.maxMistakes) && raw.maxMistakes >= 1
        ? raw.maxMistakes === 3
          ? DEFAULT_MAX_MISTAKES
          : raw.maxMistakes
        : defaults.maxMistakes;
  const theme: ThemeMode =
    typeof raw.theme === 'string' && THEMES.includes(raw.theme as ThemeMode)
      ? (raw.theme as ThemeMode)
      : defaults.theme;
  const locale: Locale = isLocale(raw.locale) ? raw.locale : defaults.locale;
  return {
    maxMistakes,
    highlightSameDigit:
      typeof raw.highlightSameDigit === 'boolean'
        ? raw.highlightSameDigit
        : defaults.highlightSameDigit,
    autoCleanNotes:
      typeof raw.autoCleanNotes === 'boolean'
        ? raw.autoCleanNotes
        : defaults.autoCleanNotes,
    theme,
    locale,
  };
}

/**
 * Safely coerces parsed JSON into a valid PersistedData object,
 * discarding any malformed fields without throwing.
 */
export function sanitizePersistedData(raw: unknown, now = Date.now()): PersistedData {
  if (!isRecord(raw)) return createDefaultPersistedData(now);

  const rawStats = isRecord(raw.stats) ? raw.stats : {};
  const stats: GameStats = {
    easy: sanitizeDifficultyStats(rawStats.easy),
    medium: sanitizeDifficultyStats(rawStats.medium),
    hard: sanitizeDifficultyStats(rawStats.hard),
    expert: sanitizeDifficultyStats(rawStats.expert),
  };

  const activeGame = isValidGameState(raw.activeGame)
    ? raw.activeGame.status === 'playing' && raw.activeGame.maxMistakes === 3
      ? { ...raw.activeGame, maxMistakes: DEFAULT_MAX_MISTAKES }
      : raw.activeGame
    : null;

  return {
    version: 1,
    activeGame,
    clearedStages: sanitizeClearedStages(raw.clearedStages),
    stats,
    settings: sanitizeSettings(raw.settings),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : now,
  };
}

/**
 * Strictly validates an imported JSON payload (either wrapped ExportPayload or raw PersistedData).
 */
export function parseAndValidateImport(
  raw: string,
  locale: Locale = 'ko',
): { ok: true; data: PersistedData } | { ok: false; error: string } {
  const err = getMessages(locale).importErrors;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: err.invalidJson };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: err.invalidRoot };
  }

  // Support both ExportPayload wrapper ({ app: 'sudoku-pwa', version: 1, data: ... }) and raw PersistedData
  let candidate: unknown = parsed;
  if ('data' in parsed) {
    if (parsed.app !== undefined && parsed.app !== 'sudoku-pwa') {
      return { ok: false, error: err.wrongApp };
    }
    if (parsed.version !== 1) {
      return { ok: false, error: err.unsupportedVersion(String(parsed.version)) };
    }
    candidate = parsed.data;
  }

  if (!isRecord(candidate) || candidate.version !== 1) {
    return { ok: false, error: err.invalidStructure };
  }

  if (candidate.activeGame !== null && candidate.activeGame !== undefined && !isValidGameState(candidate.activeGame)) {
    return { ok: false, error: err.corruptedBoard };
  }

  if (
    candidate.clearedStages !== undefined &&
    (!Array.isArray(candidate.clearedStages) ||
      !candidate.clearedStages.every((s) => typeof s === 'number' && Number.isInteger(s) && s >= 1))
  ) {
    return { ok: false, error: err.invalidStages };
  }

  if (!isRecord(candidate.stats)) {
    return { ok: false, error: err.missingStats };
  }

  return { ok: true, data: sanitizePersistedData(candidate) };
}
