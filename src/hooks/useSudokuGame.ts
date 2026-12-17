import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  applyHint,
  canRedo,
  canUndo,
  clearCell,
  createGame,
  fillAutoNotes,
  getRemainingDigitCounts,
  redo,
  restartGame,
  setCellValue,
  tickTimer,
  toggleCellNote,
  undo,
  type Difficulty,
  type Digit,
  type GameState,
} from '../engine';
import {
  importDataFromJson,
  loadPersistedData,
  savePersistedData,
  withActiveGame,
  withRecordedLoss,
  withRecordedWin,
  withUpdatedSettings,
  type PersistedData,
  type UserSettings,
} from '../storage';

function initPersistedState(): PersistedData {
  const loaded = loadPersistedData();
  if (loaded.activeGame) {
    return loaded;
  }
  const initialGame = createGame({
    difficulty: 'easy',
    maxMistakes: loaded.settings.maxMistakes,
  });
  const next = withActiveGame(loaded, initialGame);
  savePersistedData(next);
  return next;
}

export function useSudokuGame(isTimerBlocked: boolean) {
  const [persisted, setPersisted] = useState<PersistedData>(initPersistedState);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const game = persisted.activeGame!;
  const { settings } = persisted;

  // Auto-save to localStorage whenever state updates
  useEffect(() => {
    savePersistedData(persisted);
  }, [persisted]);

  // Auto-pause when app moves to background (iOS PWA app switch)
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden && game.status === 'playing') {
        setIsPaused(true);
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [game.status]);

  // 1-second active play timer
  useEffect(() => {
    if (game.status !== 'playing' || isPaused || isTimerBlocked) return;
    const id = window.setInterval(() => {
      setPersisted((prev) => {
        if (!prev.activeGame || prev.activeGame.status !== 'playing') return prev;
        return withActiveGame(prev, tickTimer(prev.activeGame, 1));
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [game.status, isPaused, isTimerBlocked]);

  const applyGameUpdate = useCallback((updater: (current: GameState) => GameState) => {
    setPersisted((prev) => {
      const current = prev.activeGame;
      if (!current) return prev;
      const next = updater(current);
      if (next === current) return prev;

      if (current.status === 'playing' && next.status === 'won') {
        return withRecordedWin(prev, next);
      }
      if (current.status === 'playing' && next.status === 'lost') {
        return withRecordedLoss(prev, next);
      }
      return withActiveGame(prev, next);
    });
  }, []);

  const inputDigit = useCallback(
    (digit: Digit) => {
      if (selectedIndex === null || isPaused) return;
      if (isNoteMode) {
        applyGameUpdate((curr) => toggleCellNote(curr, selectedIndex, digit));
      } else {
        applyGameUpdate((curr) =>
          setCellValue(curr, selectedIndex, digit, {
            autoCleanNotes: settings.autoCleanNotes,
          }),
        );
      }
    },
    [selectedIndex, isPaused, isNoteMode, applyGameUpdate, settings.autoCleanNotes],
  );

  const eraseCell = useCallback(() => {
    if (selectedIndex === null || isPaused) return;
    applyGameUpdate((curr) => clearCell(curr, selectedIndex));
  }, [selectedIndex, isPaused, applyGameUpdate]);

  const undoMove = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) => undo(curr));
  }, [isPaused, applyGameUpdate]);

  const redoMove = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) => redo(curr));
  }, [isPaused, applyGameUpdate]);

  const useHint = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) =>
      applyHint(curr, selectedIndex ?? undefined, {
        autoCleanNotes: settings.autoCleanNotes,
      }),
    );
  }, [isPaused, selectedIndex, applyGameUpdate, settings.autoCleanNotes]);

  const autoFillNotes = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) => fillAutoNotes(curr));
  }, [isPaused, applyGameUpdate]);

  const resetUiForNewBoard = useCallback(() => {
    setSelectedIndex(null);
    setIsNoteMode(false);
    setIsPaused(false);
  }, []);

  const startDifficulty = useCallback(
    (difficulty: Difficulty) => {
      setPersisted((prev) =>
        withActiveGame(
          prev,
          createGame({ difficulty, maxMistakes: prev.settings.maxMistakes }),
        ),
      );
      resetUiForNewBoard();
    },
    [resetUiForNewBoard],
  );

  const startStage = useCallback(
    (stage: number) => {
      setPersisted((prev) =>
        withActiveGame(
          prev,
          createGame({
            difficulty: 'easy',
            stage,
            maxMistakes: prev.settings.maxMistakes,
          }),
        ),
      );
      resetUiForNewBoard();
    },
    [resetUiForNewBoard],
  );

  const restartCurrent = useCallback(() => {
    setPersisted((prev) => {
      if (!prev.activeGame) return prev;
      return withActiveGame(prev, restartGame(prev.activeGame));
    });
    resetUiForNewBoard();
  }, [resetUiForNewBoard]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setPersisted((prev) => {
      let next = withUpdatedSettings(prev, patch);
      if (
        'maxMistakes' in patch &&
        next.activeGame &&
        next.activeGame.status === 'playing'
      ) {
        next = withActiveGame(next, {
          ...next.activeGame,
          maxMistakes: next.settings.maxMistakes,
        });
      }
      return next;
    });
  }, []);

  const importJson = useCallback(
    (raw: string): { ok: true } | { ok: false; error: string } => {
      const result = importDataFromJson(raw);
      if (!result.ok) return result;
      const imported = result.data.activeGame
        ? result.data
        : withActiveGame(
            result.data,
            createGame({
              difficulty: 'easy',
              maxMistakes: result.data.settings.maxMistakes,
            }),
          );
      setPersisted(imported);
      setSelectedIndex(null);
      setIsPaused(false);
      return { ok: true };
    },
    [],
  );

  const remainingCounts = useMemo(
    () => getRemainingDigitCounts(game.board, game.solution),
    [game.board, game.solution],
  );

  return {
    persisted,
    game,
    settings,
    selectedIndex,
    setSelectedIndex,
    isNoteMode,
    toggleNoteMode: useCallback(() => setIsNoteMode((v) => !v), []),
    isPaused,
    setIsPaused,
    togglePause: useCallback(() => setIsPaused((p) => !p), []),
    remainingCounts,
    canUndoMove: canUndo(game),
    canRedoMove: canRedo(game),
    inputDigit,
    eraseCell,
    undoMove,
    redoMove,
    useHint,
    autoFillNotes,
    startDifficulty,
    startStage,
    restartCurrent,
    updateSettings,
    importJson,
  };
}
