import type { GameState } from '../engine';
import { useI18n } from '../i18n';
import { formatTime } from './format';
import {
  MoonIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RefreshIcon,
  SettingsIcon,
  SunIcon,
} from './icons';

interface HeaderBarProps {
  game: GameState;
  isPaused: boolean;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenNewGame: () => void;
  onOpenSettings: () => void;
}

export function HeaderBar({
  game,
  isPaused,
  resolvedTheme,
  onToggleTheme,
  onTogglePause,
  onRestart,
  onOpenNewGame,
  onOpenSettings,
}: HeaderBarProps) {
  const { t } = useI18n();
  const diffLabel = t.difficultyLabel[game.difficulty];
  const prefixLabel =
    game.stage !== undefined
      ? t.header.stagePrefix(game.stage)
      : t.header.difficultyPrefix;

  const mistakeText =
    game.maxMistakes !== null
      ? `${game.mistakes}/${game.maxMistakes}`
      : `${game.mistakes}`;

  const mistakeWarning =
    game.maxMistakes !== null && game.mistakes >= game.maxMistakes - 1;

  return (
    <header className="header-bar">
      <div className="header-top">
        <div className="mode-indicator">
          <span className="mode-prefix">{prefixLabel}</span>
          <span className={`diff-badge diff-badge--${game.difficulty}`}>
            {diffLabel}
          </span>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={
              resolvedTheme === 'dark'
                ? t.header.switchToLight
                : t.header.switchToDark
            }
            title={
              resolvedTheme === 'dark' ? t.header.lightMode : t.header.darkMode
            }
          >
            {resolvedTheme === 'dark' ? <SunIcon size={19} /> : <MoonIcon size={19} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenNewGame}
            aria-label={t.header.newGame}
            title={t.header.newGame}
          >
            <PlusIcon size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onRestart}
            aria-label={t.header.restartGame}
            title={t.header.restartGame}
          >
            <RefreshIcon size={19} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label={t.header.settingsAndStats}
            title={t.header.settingsAndStats}
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </div>

      <div className="status-strip">
        <div className={`stat-chip ${mistakeWarning ? 'stat-chip--danger' : ''}`}>
          <span className="stat-label">{t.header.mistakes}</span>
          <span className="stat-value">{mistakeText}</span>
        </div>

        <button
          type="button"
          className="stat-chip stat-chip--button"
          onClick={onTogglePause}
          disabled={game.status !== 'playing'}
          aria-label={isPaused ? t.header.resumeGame : t.header.pauseGame}
        >
          <span className="stat-value tabular-nums">
            {formatTime(game.elapsedSeconds)}
          </span>
          {game.status === 'playing' && (
            <span className="stat-icon" aria-hidden="true">
              {isPaused ? <PlayIcon size={13} /> : <PauseIcon size={13} />}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
