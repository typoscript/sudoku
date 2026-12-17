export type {
  DifficultyStats,
  ExportPayload,
  GameStats,
  ImportResult,
  Locale,
  PersistedData,
  StorageLike,
  ThemeMode,
  UserSettings,
} from './types';

export {
  createDefaultPersistedData,
  createDefaultSettings,
  createDefaultStats,
  createEmptyDifficultyStats,
  isValidGameState,
  parseAndValidateImport,
  sanitizePersistedData,
} from './validation';

export {
  STORAGE_KEY,
  clearPersistedData,
  exportDataToJson,
  getNextUnclearedStage,
  importDataFromJson,
  loadPersistedData,
  savePersistedData,
  withActiveGame,
  withRecordedLoss,
  withRecordedWin,
  withUpdatedSettings,
} from './store';
