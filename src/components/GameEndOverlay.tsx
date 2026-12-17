import type { GameState } from '../engine';
import { useI18n } from '../i18n';
import { formatTime } from './format';

interface GameEndOverlayProps {
  game: GameState;
  isPaused: boolean;
  onResume: () => void;
  onNextStage: (nextStage: number) => void;
  onNewGame: () => void;
  onRestart: () => void;
}

export function GameEndOverlay({
  game,
  isPaused,
  onResume,
  onNextStage,
  onNewGame,
  onRestart,
}: GameEndOverlayProps) {
  const { t } = useI18n();

  if (game.status === 'playing' && !isPaused) return null;

  const diffLabel = t.difficultyLabel[game.difficulty];
  const puzzleLabel =
    game.stage !== undefined ? t.header.stagePrefix(game.stage) : diffLabel;

  return (
    <div className="board-overlay" role="dialog" aria-modal="true">
      <div className="overlay-card">
        {game.status === 'playing' && isPaused && (
          <>
            <h3>{t.overlay.pausedTitle}</h3>
            <p className="overlay-sub">
              {game.stage !== undefined
                ? `${t.header.stagePrefix(game.stage)} · ${diffLabel}`
                : diffLabel}{' '}
              · {formatTime(game.elapsedSeconds)}
            </p>
            <button type="button" className="primary-btn" onClick={onResume}>
              {t.overlay.resume}
            </button>
          </>
        )}

        {game.status === 'won' && (
          <>
            <h3>{t.overlay.wonTitle}</h3>
            <p className="overlay-sub">{t.overlay.wonSubtitle(puzzleLabel)}</p>
            <div className="overlay-metrics">
              <div>
                <span className="overlay-metric-val">{formatTime(game.elapsedSeconds)}</span>
                <span className="overlay-metric-lbl">{t.overlay.timeMetric}</span>
              </div>
              <div>
                <span className="overlay-metric-val">{game.mistakes}</span>
                <span className="overlay-metric-lbl">{t.overlay.mistakesMetric}</span>
              </div>
            </div>
            <div className="overlay-actions">
              {game.stage !== undefined ? (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => onNextStage(game.stage! + 1)}
                >
                  {t.overlay.nextStage(game.stage + 1)}
                </button>
              ) : (
                <button type="button" className="primary-btn" onClick={onNewGame}>
                  {t.overlay.startNewGame}
                </button>
              )}
              <button type="button" className="secondary-btn" onClick={onNewGame}>
                {t.overlay.chooseDifficultyOrStage}
              </button>
            </div>
          </>
        )}

        {game.status === 'lost' && (
          <>
            <h3>{t.overlay.lostTitle}</h3>
            <p className="overlay-sub">{t.overlay.lostSubtitle(game.maxMistakes)}</p>
            <div className="overlay-actions">
              <button type="button" className="primary-btn" onClick={onRestart}>
                {t.overlay.retrySamePuzzle}
              </button>
              <button type="button" className="secondary-btn" onClick={onNewGame}>
                {t.overlay.chooseNewGame}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
