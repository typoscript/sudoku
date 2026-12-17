import type { Difficulty, GameState } from '../engine';
import type { Locale } from '../i18n/messages';

export type { Locale };

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface DifficultyStats {
  played: number;
  won: number;
  bestTimeSeconds: number | null;
  totalTimeSeconds: number;
  currentStreak: number;
  bestStreak: number;
}

export type GameStats = Record<Difficulty, DifficultyStats>;

export type ThemeMode = 'system' | 'light' | 'dark';

export interface UserSettings {
  /** Maximum mistakes allowed before game over (5 or null for unlimited). */
  maxMistakes: number | null;
  /** Highlight all cells matching the selected cell's digit. */
  highlightSameDigit: boolean;
  /** Automatically erase peer pencil notes when placing a valid digit. */
  autoCleanNotes: boolean;
  /** Color theme preference (follows OS when set to 'system'). */
  theme: ThemeMode;
  /** UI language ('ko' | 'en'). */
  locale: Locale;
}

export interface PersistedData {
  version: 1;
  activeGame: GameState | null;
  /** Sorted unique list of 1-based stage numbers cleared by the player. */
  clearedStages: number[];
  stats: GameStats;
  settings: UserSettings;
  updatedAt: number;
}

export interface ExportPayload {
  app: 'sudoku-pwa';
  version: 1;
  exportedAt: string;
  data: PersistedData;
}

export type ImportResult =
  | { ok: true; data: PersistedData }
  | { ok: false; error: string };
