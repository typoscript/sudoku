import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  applyHint,
  canRedo,
  canUndo,
  clearCell,
  colOf,
  createGame,
  fillAutoNotes,
  getRemainingDigitCounts,
  indexOf,
  redo,
  restartGame,
  rowOf,
  setCellValue,
  tickTimer,
  toggleCellNote,
  undo,
  type Difficulty,
  type Digit,
  type GameState,
} from './engine';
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
} from './storage';
import {
  ActionToolbar,
  GameEndOverlay,
  HeaderBar,
  NewGameModal,
  NumberPad,
  SettingsStatsModal,
  SudokuBoard,
} from './components';
import './components/sudoku.css';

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

export function App() {
  const [persisted, setPersisted] = useState<PersistedData>(initPersistedState);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  const game = persisted.activeGame!;
  const { settings } = persisted;
  const anyModalOpen = isNewGameOpen || isSettingsOpen;
  const resolvedTheme: 'light' | 'dark' =
    settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme;

  // Listen to OS dark/light mode changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync HTML data-theme attribute and iOS Safari status bar theme-color
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    const themeColor = resolvedTheme === 'dark' ? '#0b1120' : '#f8fafc';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', themeColor);
    }
  }, [resolvedTheme]);

  // Auto-save to localStorage whenever persisted state updates
  useEffect(() => {
    savePersistedData(persisted);
  }, [persisted]);

  // Pause automatically when app goes to background (iOS PWA app switch)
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

  // 1-second active game timer
  useEffect(() => {
    if (game.status !== 'playing' || isPaused || anyModalOpen) return;
    const id = window.setInterval(() => {
      setPersisted((prev) => {
        if (!prev.activeGame || prev.activeGame.status !== 'playing') return prev;
        return withActiveGame(prev, tickTimer(prev.activeGame, 1));
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [game.status, isPaused, anyModalOpen]);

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

  const handleInputDigit = useCallback(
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

  const handleErase = useCallback(() => {
    if (selectedIndex === null || isPaused) return;
    applyGameUpdate((curr) => clearCell(curr, selectedIndex));
  }, [selectedIndex, isPaused, applyGameUpdate]);

  const handleUndo = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) => undo(curr));
  }, [isPaused, applyGameUpdate]);

  const handleRedo = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) => redo(curr));
  }, [isPaused, applyGameUpdate]);

  const handleHint = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) =>
      applyHint(curr, selectedIndex ?? undefined, {
        autoCleanNotes: settings.autoCleanNotes,
      }),
    );
  }, [isPaused, selectedIndex, applyGameUpdate, settings.autoCleanNotes]);

  const handleAutoNotes = useCallback(() => {
    if (isPaused) return;
    applyGameUpdate((curr) => fillAutoNotes(curr));
  }, [isPaused, applyGameUpdate]);

  const handleStartDifficulty = useCallback((difficulty: Difficulty) => {
    setPersisted((prev) => {
      const nextGame = createGame({
        difficulty,
        maxMistakes: prev.settings.maxMistakes,
      });
      return withActiveGame(prev, nextGame);
    });
    setSelectedIndex(null);
    setIsNoteMode(false);
    setIsPaused(false);
  }, []);

  const handleStartStage = useCallback((stage: number) => {
    setPersisted((prev) => {
      const nextGame = createGame({
        difficulty: 'easy',
        stage,
        maxMistakes: prev.settings.maxMistakes,
      });
      return withActiveGame(prev, nextGame);
    });
    setSelectedIndex(null);
    setIsNoteMode(false);
    setIsPaused(false);
  }, []);

  const handleRestartCurrent = useCallback(() => {
    setPersisted((prev) => {
      if (!prev.activeGame) return prev;
      return withActiveGame(prev, restartGame(prev.activeGame));
    });
    setSelectedIndex(null);
    setIsNoteMode(false);
    setIsPaused(false);
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<UserSettings>) => {
    setPersisted((prev) => {
      let next = withUpdatedSettings(prev, patch);
      // Apply mistake-limit setting immediately to active playing game
      if ('maxMistakes' in patch && next.activeGame && next.activeGame.status === 'playing') {
        next = withActiveGame(next, {
          ...next.activeGame,
          maxMistakes: next.settings.maxMistakes,
        });
      }
      return next;
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    handleUpdateSettings({
      theme: resolvedTheme === 'dark' ? 'light' : 'dark',
    });
  }, [resolvedTheme, handleUpdateSettings]);

  const handleImportJson = useCallback(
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

  // Hardware keyboard support (desktop testing & iPad keyboard)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (anyModalOpen || isPaused || game.status !== 'playing') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleInputDigit(Number(e.key) as Digit);
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setIsNoteMode((v) => !v);
        return;
      }

      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        setSelectedIndex((prev) => {
          if (prev === null) return 40;
          let r = rowOf(prev);
          let c = colOf(prev);
          if (e.key === 'ArrowUp') r = (r + 8) % 9;
          if (e.key === 'ArrowDown') r = (r + 1) % 9;
          if (e.key === 'ArrowLeft') c = (c + 8) % 9;
          if (e.key === 'ArrowRight') c = (c + 1) % 9;
          return indexOf(r, c);
        });
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    anyModalOpen,
    isPaused,
    game.status,
    handleInputDigit,
    handleErase,
    handleUndo,
    handleRedo,
  ]);

  const remainingCounts = useMemo(
    () => getRemainingDigitCounts(game.board, game.solution),
    [game.board, game.solution],
  );

  const controlsDisabled = game.status !== 'playing' || isPaused;

  return (
    <div className="app-shell">
      <HeaderBar
        game={game}
        isPaused={isPaused}
        resolvedTheme={resolvedTheme}
        onToggleTheme={handleToggleTheme}
        onTogglePause={() => setIsPaused((p) => !p)}
        onOpenNewGame={() => setIsNewGameOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="board-stage">
        <SudokuBoard
          game={game}
          selectedIndex={selectedIndex}
          highlightSameDigit={settings.highlightSameDigit}
          isPaused={isPaused}
          onSelectCell={(idx) => setSelectedIndex(idx)}
        />
        <GameEndOverlay
          game={game}
          isPaused={isPaused}
          onResume={() => setIsPaused(false)}
          onNextStage={handleStartStage}
          onNewGame={() => setIsNewGameOpen(true)}
          onRestart={handleRestartCurrent}
        />
      </main>

      <section className="controls-dock" aria-label="입력 컨트롤">
        <ActionToolbar
          canUndo={canUndo(game)}
          canRedo={canRedo(game)}
          isNoteMode={isNoteMode}
          disabled={controlsDisabled}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onErase={handleErase}
          onToggleNoteMode={() => setIsNoteMode((v) => !v)}
          onAutoNotes={handleAutoNotes}
          onHint={handleHint}
        />

        <NumberPad
          remainingCounts={remainingCounts}
          isNoteMode={isNoteMode}
          disabled={controlsDisabled}
          onInputDigit={handleInputDigit}
        />
      </section>

      <NewGameModal
        isOpen={isNewGameOpen}
        stats={persisted.stats}
        clearedStages={persisted.clearedStages}
        currentStage={game.stage}
        onClose={() => setIsNewGameOpen(false)}
        onStartDifficulty={handleStartDifficulty}
        onStartStage={handleStartStage}
        onRestartCurrent={handleRestartCurrent}
      />

      <SettingsStatsModal
        isOpen={isSettingsOpen}
        persisted={persisted}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onImportJson={handleImportJson}
      />
    </div>
  );
}
