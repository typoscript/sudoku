import type { GameState } from '../engine';
import { DIFFICULTY_META, formatTime } from './format';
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
  const diffMeta = DIFFICULTY_META[game.difficulty];
  const prefixLabel =
    game.stage !== undefined ? `Stage ${game.stage}` : '난이도';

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
            {diffMeta.koLabel}
          </span>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={resolvedTheme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
            title={resolvedTheme === 'dark' ? '라이트 모드' : '다크 모드'}
          >
            {resolvedTheme === 'dark' ? <SunIcon size={19} /> : <MoonIcon size={19} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenNewGame}
            aria-label="새 게임"
            title="새 게임"
          >
            <PlusIcon size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onRestart}
            aria-label="현재 게임 초기화"
            title="현재 게임 초기화"
          >
            <RefreshIcon size={19} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="통계 및 설정"
            title="통계 및 설정"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </div>

      <div className="status-strip">
        <div className={`stat-chip ${mistakeWarning ? 'stat-chip--danger' : ''}`}>
          <span className="stat-label">실수</span>
          <span className="stat-value">{mistakeText}</span>
        </div>

        <button
          type="button"
          className="stat-chip stat-chip--button"
          onClick={onTogglePause}
          disabled={game.status !== 'playing'}
          aria-label={isPaused ? '게임 재개' : '일시 정지'}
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
