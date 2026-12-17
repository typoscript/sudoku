import type { GameState } from '../engine';
import { DIFFICULTY_META, formatTime } from './format';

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
  if (game.status === 'playing' && !isPaused) return null;

  return (
    <div className="board-overlay" role="dialog" aria-modal="true">
      <div className="overlay-card">
        {game.status === 'playing' && isPaused && (
          <>
            <h3>일시 정지</h3>
            <p className="overlay-sub">
              {game.stage !== undefined
                ? `Stage ${game.stage} · ${DIFFICULTY_META[game.difficulty].koLabel}`
                : DIFFICULTY_META[game.difficulty].koLabel}{' '}
              · {formatTime(game.elapsedSeconds)}
            </p>
            <button type="button" className="primary-btn" onClick={onResume}>
              계속 풀기
            </button>
          </>
        )}

        {game.status === 'won' && (
          <>
            <h3>클리어!</h3>
            <p className="overlay-sub">
              {game.stage !== undefined
                ? `Stage ${game.stage}`
                : DIFFICULTY_META[game.difficulty].koLabel}{' '}
              퍼즐을 완료했습니다.
            </p>
            <div className="overlay-metrics">
              <div>
                <span className="overlay-metric-val">{formatTime(game.elapsedSeconds)}</span>
                <span className="overlay-metric-lbl">기록</span>
              </div>
              <div>
                <span className="overlay-metric-val">{game.mistakes}</span>
                <span className="overlay-metric-lbl">실수</span>
              </div>
            </div>
            <div className="overlay-actions">
              {game.stage !== undefined ? (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => onNextStage(game.stage! + 1)}
                >
                  다음 스테이지 (Stage {game.stage + 1})
                </button>
              ) : (
                <button type="button" className="primary-btn" onClick={onNewGame}>
                  새 게임 시작
                </button>
              )}
              <button type="button" className="secondary-btn" onClick={onNewGame}>
                난이도 / 스테이지 선택
              </button>
            </div>
          </>
        )}

        {game.status === 'lost' && (
          <>
            <h3>게임 오버</h3>
            <p className="overlay-sub">
              실수 제한({game.maxMistakes}회)에 도달했습니다.
            </p>
            <div className="overlay-actions">
              <button type="button" className="primary-btn" onClick={onRestart}>
                같은 판 다시 도전
              </button>
              <button type="button" className="secondary-btn" onClick={onNewGame}>
                새 게임 선택
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
