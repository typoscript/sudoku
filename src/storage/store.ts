import type { Difficulty, GameState } from '../engine';
import type {
  ExportPayload,
  ImportResult,
  Locale,
  PersistedData,
  StorageLike,
  UserSettings,
} from './types';
import {
  createDefaultPersistedData,
  parseAndValidateImport,
  sanitizePersistedData,
} from './validation';

export const STORAGE_KEY = 'sudoku-pwa:v1';

function resolveStorage(storage?: StorageLike): StorageLike | null {
  if (storage) return storage;
  if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
    try {
      return globalThis.localStorage;
    } catch {
      return null;
    }
  }
  return null;
}

export function loadPersistedData(storage?: StorageLike): PersistedData {
  const store = resolveStorage(storage);
  if (!store) return createDefaultPersistedData();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPersistedData();
    return sanitizePersistedData(JSON.parse(raw));
  } catch {
    return createDefaultPersistedData();
  }
}

export function savePersistedData(
  data: PersistedData,
  storage?: StorageLike,
): boolean {
  const store = resolveStorage(storage);
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedData(storage?: StorageLike): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors (e.g. restricted privacy mode)
  }
}

/**
 * Pure state helpers returning updated PersistedData (ready to save).
 */
export function withActiveGame(
  data: PersistedData,
  game: GameState | null,
  now = Date.now(),
): PersistedData {
  return {
    ...data,
    activeGame: game,
    updatedAt: now,
  };
}

export function withRecordedWin(
  data: PersistedData,
  game: GameState,
  now = Date.now(),
): PersistedData {
  const diff: Difficulty = game.difficulty;
  const prev = data.stats[diff];
  const nextStreak = prev.currentStreak + 1;
  const nextBestTime =
    prev.bestTimeSeconds === null
      ? game.elapsedSeconds
      : Math.min(prev.bestTimeSeconds, game.elapsedSeconds);

  const clearedSet = new Set(data.clearedStages);
  if (game.stage !== undefined && game.stage >= 1) {
    clearedSet.add(game.stage);
  }

  return {
    ...data,
    activeGame: game,
    clearedStages: Array.from(clearedSet).sort((a, b) => a - b),
    stats: {
      ...data.stats,
      [diff]: {
        played: prev.played + 1,
        won: prev.won + 1,
        bestTimeSeconds: nextBestTime,
        totalTimeSeconds: prev.totalTimeSeconds + game.elapsedSeconds,
        currentStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      },
    },
    updatedAt: now,
  };
}

export function withRecordedLoss(
  data: PersistedData,
  game: GameState,
  now = Date.now(),
): PersistedData {
  const diff: Difficulty = game.difficulty;
  const prev = data.stats[diff];
  return {
    ...data,
    activeGame: game,
    stats: {
      ...data.stats,
      [diff]: {
        ...prev,
        played: prev.played + 1,
        currentStreak: 0,
      },
    },
    updatedAt: now,
  };
}

export function withUpdatedSettings(
  data: PersistedData,
  patch: Partial<UserSettings>,
  now = Date.now(),
): PersistedData {
  return {
    ...data,
    settings: {
      ...data.settings,
      ...patch,
    },
    updatedAt: now,
  };
}

export function getNextUnclearedStage(clearedStages: readonly number[]): number {
  const cleared = new Set(clearedStages);
  let stage = 1;
  while (cleared.has(stage)) {
    stage++;
  }
  return stage;
}

/**
 * Exports all persisted data (active board, cleared stages, stats, settings) as formatted JSON.
 */
export function exportDataToJson(data: PersistedData, now = new Date()): string {
  const payload: ExportPayload = {
    app: 'sudoku-pwa',
    version: 1,
    exportedAt: now.toISOString(),
    data,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Validates and imports JSON backup, persisting it immediately if a storage is available.
 */
export function importDataFromJson(
  raw: string,
  storage?: StorageLike,
  locale: Locale = 'ko',
): ImportResult {
  const result = parseAndValidateImport(raw, locale);
  if (!result.ok) return result;
  savePersistedData(result.data, storage);
  return result;
}
