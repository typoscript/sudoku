import { describe, expect, it } from 'vitest';
import { createGame, setCellValue, tickTimer, toggleCellNote } from '../../engine';
import { detectDefaultLocale } from '../../i18n/messages';
import {
  STORAGE_KEY,
  clearPersistedData,
  createDefaultPersistedData,
  exportDataToJson,
  getNextUnclearedStage,
  importDataFromJson,
  loadPersistedData,
  savePersistedData,
  withActiveGame,
  withRecordedLoss,
  withRecordedWin,
  withUpdatedSettings,
  type StorageLike,
} from '../index';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('storage module', () => {
  it('auto-saves and restores an active game with moves, notes, and history', () => {
    const storage = createMemoryStorage();
    let game = createGame({ difficulty: 'easy', seed: 'persist-test', now: 1000 });
    const emptyIdx = game.puzzle.findIndex((v) => v === 0);
    game = toggleCellNote(game, emptyIdx, game.solution[emptyIdx]!);
    game = setCellValue(game, emptyIdx, game.solution[emptyIdx]!);
    game = tickTimer(game, 45);

    const data = withActiveGame(createDefaultPersistedData(1000), game, 2000);
    expect(savePersistedData(data, storage)).toBe(true);

    const loaded = loadPersistedData(storage);
    expect(loaded.activeGame).toEqual(game);
    expect(loaded.activeGame?.history).toHaveLength(2);
    expect(loaded.activeGame?.elapsedSeconds).toBe(45);
  });

  it('tracks wins, best times, streaks, losses, and cleared stages', () => {
    let data = createDefaultPersistedData(1000);

    let stage1 = createGame({ difficulty: 'easy', stage: 1, now: 1000 });
    stage1 = tickTimer(stage1, 120);
    data = withRecordedWin(data, stage1, 2000);

    let stage2 = createGame({ difficulty: 'easy', stage: 2, now: 2000 });
    stage2 = tickTimer(stage2, 85);
    data = withRecordedWin(data, stage2, 3000);

    // Replaying stage 1 does not duplicate clearedStages
    data = withRecordedWin(data, stage1, 4000);

    expect(data.clearedStages).toEqual([1, 2]);
    expect(getNextUnclearedStage(data.clearedStages)).toBe(3);
    expect(data.stats.easy).toEqual({
      played: 3,
      won: 3,
      bestTimeSeconds: 85,
      totalTimeSeconds: 325,
      currentStreak: 3,
      bestStreak: 3,
    });

    // Loss resets currentStreak but keeps bestStreak
    data = withRecordedLoss(data, stage2, 5000);
    expect(data.stats.easy.played).toBe(4);
    expect(data.stats.easy.won).toBe(3);
    expect(data.stats.easy.currentStreak).toBe(0);
    expect(data.stats.easy.bestStreak).toBe(3);
  });

  it('updates user settings immutably and migrates legacy 3-mistake limit to 5', () => {
    const initial = createDefaultPersistedData(1000);
    const nextLocale = initial.settings.locale === 'ko' ? 'en' : 'ko';
    const updated = withUpdatedSettings(
      initial,
      { maxMistakes: null, autoCleanNotes: false, theme: 'dark', locale: nextLocale },
      2000,
    );

    expect(updated.settings.maxMistakes).toBeNull();
    expect(updated.settings.autoCleanNotes).toBe(false);
    expect(updated.settings.highlightSameDigit).toBe(true);
    expect(updated.settings.theme).toBe('dark');
    expect(updated.settings.locale).toBe(nextLocale);
    expect(initial.settings.maxMistakes).toBe(5);
    expect(initial.settings.theme).toBe('system');
    expect(initial.settings.locale).toBe(detectDefaultLocale());

    // English localized import error message
    const badEn = importDataFromJson('{not json', undefined, 'en');
    expect(badEn.ok).toBe(false);
    if (!badEn.ok) {
      expect(badEn.error).toContain('Invalid JSON');
    }

    // Legacy persisted data with maxMistakes: 3 upgrades cleanly to 5
    const storage = createMemoryStorage();
    const legacyGame = createGame({ difficulty: 'easy', seed: 'legacy', maxMistakes: 3, now: 1000 });
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...initial,
        activeGame: legacyGame,
        settings: { ...initial.settings, maxMistakes: 3 },
      }),
    );
    const loaded = loadPersistedData(storage);
    expect(loaded.settings.maxMistakes).toBe(5);
    expect(loaded.activeGame?.maxMistakes).toBe(5);
  });

  it('exports and imports JSON backup cleanly and rejects malformed payloads', () => {
    const storage = createMemoryStorage();
    let data = createDefaultPersistedData(1000);
    const game = createGame({ difficulty: 'hard', seed: 'backup-1', now: 1000 });
    data = withRecordedWin(data, { ...game, stage: 26, elapsedSeconds: 310 }, 2000);
    data = withUpdatedSettings(data, { maxMistakes: null }, 3000);

    const json = exportDataToJson(data, new Date('2026-12-17T00:00:00Z'));
    const imported = importDataFromJson(json, storage);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data.clearedStages).toEqual([26]);
      expect(imported.data.stats.hard.bestTimeSeconds).toBe(310);
      expect(imported.data.settings.maxMistakes).toBeNull();
      expect(loadPersistedData(storage)).toEqual(imported.data);
    }

    // Invalid JSON string
    expect(importDataFromJson('{not json', storage).ok).toBe(false);

    // Wrong app identifier
    expect(
      importDataFromJson(JSON.stringify({ app: 'other-app', version: 1, data }), storage).ok,
    ).toBe(false);

    // Corrupted activeGame board length
    const badBoard = {
      ...data,
      activeGame: { ...game, board: [1, 2, 3] },
    };
    expect(importDataFromJson(JSON.stringify(badBoard), storage).ok).toBe(false);
  });

  it('handles corrupted storage or throwing storage gracefully', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEY, 'corrupted{{{');
    const fallback = loadPersistedData(storage);
    expect(fallback.activeGame).toBeNull();
    expect(fallback.clearedStages).toEqual([]);

    clearPersistedData(storage);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();

    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota exceeded');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    };
    expect(savePersistedData(fallback, throwingStorage)).toBe(false);
    expect(loadPersistedData(throwingStorage).version).toBe(1);
  });
});
