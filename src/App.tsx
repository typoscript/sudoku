import { useCallback, useState } from 'react';
import {
  ActionToolbar,
  GameEndOverlay,
  HeaderBar,
  NewGameModal,
  NumberPad,
  SettingsStatsModal,
  SudokuBoard,
} from './components';
import { useKeyboardControls, useSudokuGame, useTheme } from './hooks';
import './components/sudoku.css';

export function App() {
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const anyModalOpen = isNewGameOpen || isSettingsOpen;

  const {
    persisted,
    game,
    settings,
    selectedIndex,
    setSelectedIndex,
    isNoteMode,
    toggleNoteMode,
    isPaused,
    setIsPaused,
    togglePause,
    remainingCounts,
    canUndoMove,
    canRedoMove,
    inputDigit,
    eraseCell,
    undoMove,
    redoMove,
    autoFillNotes,
    startDifficulty,
    startStage,
    restartCurrent,
    updateSettings,
    importJson,
  } = useSudokuGame(anyModalOpen);

  const resolvedTheme = useTheme(settings.theme);

  const handleToggleTheme = useCallback(() => {
    updateSettings({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });
  }, [resolvedTheme, updateSettings]);

  const handleCloseModals = useCallback(() => {
    setIsNewGameOpen(false);
    setIsSettingsOpen(false);
  }, []);

  const handleRestartWithConfirm = useCallback(() => {
    const hasProgress =
      game.status === 'playing' &&
      (game.history.length > 0 || game.mistakes > 0);
    if (hasProgress && !window.confirm('현재 게임을 처음부터 다시 시작할까요?')) {
      return;
    }
    restartCurrent();
  }, [game.status, game.history.length, game.mistakes, restartCurrent]);

  useKeyboardControls({
    enabled: !anyModalOpen && !isPaused && game.status === 'playing',
    onInputDigit: inputDigit,
    onErase: eraseCell,
    onUndo: undoMove,
    onRedo: redoMove,
    onToggleNoteMode: toggleNoteMode,
    onSelectIndex: setSelectedIndex,
    onEscape: anyModalOpen ? handleCloseModals : undefined,
  });

  const controlsDisabled = game.status !== 'playing' || isPaused;

  return (
    <div className="app-shell">
      <HeaderBar
        game={game}
        isPaused={isPaused}
        resolvedTheme={resolvedTheme}
        onToggleTheme={handleToggleTheme}
        onTogglePause={togglePause}
        onRestart={handleRestartWithConfirm}
        onOpenNewGame={() => setIsNewGameOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="board-stage">
        <SudokuBoard
          game={game}
          selectedIndex={selectedIndex}
          highlightSameDigit={settings.highlightSameDigit}
          isPaused={isPaused}
          onSelectCell={setSelectedIndex}
        />
        <GameEndOverlay
          game={game}
          isPaused={isPaused}
          onResume={() => setIsPaused(false)}
          onNextStage={startStage}
          onNewGame={() => setIsNewGameOpen(true)}
          onRestart={restartCurrent}
        />
      </main>

      <section className="controls-dock" aria-label="입력 컨트롤">
        <ActionToolbar
          canUndo={canUndoMove}
          canRedo={canRedoMove}
          isNoteMode={isNoteMode}
          disabled={controlsDisabled}
          onUndo={undoMove}
          onRedo={redoMove}
          onErase={eraseCell}
          onToggleNoteMode={toggleNoteMode}
          onAutoNotes={autoFillNotes}
        />

        <NumberPad
          remainingCounts={remainingCounts}
          isNoteMode={isNoteMode}
          disabled={controlsDisabled}
          onInputDigit={inputDigit}
        />
      </section>

      <NewGameModal
        isOpen={isNewGameOpen}
        stats={persisted.stats}
        clearedStages={persisted.clearedStages}
        currentStage={game.stage}
        onClose={() => setIsNewGameOpen(false)}
        onStartDifficulty={startDifficulty}
        onStartStage={startStage}
        onRestartCurrent={restartCurrent}
      />

      <SettingsStatsModal
        isOpen={isSettingsOpen}
        persisted={persisted}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onImportJson={importJson}
      />
    </div>
  );
}
