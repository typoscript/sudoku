import { useState } from 'react';
import { difficultyForStage, type Difficulty } from '../engine';
import type { GameStats } from '../storage';
import { getNextUnclearedStage } from '../storage';
import { DIFFICULTY_META, formatTime } from './format';
import { CheckIcon, CloseIcon } from './icons';

interface NewGameModalProps {
  isOpen: boolean;
  stats: GameStats;
  clearedStages: readonly number[];
  currentStage?: number;
  onClose: () => void;
  onStartDifficulty: (difficulty: Difficulty) => void;
  onStartStage: (stage: number) => void;
  onRestartCurrent: () => void;
}

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const STAGE_COUNT = 60;

export function NewGameModal({
  isOpen,
  stats,
  clearedStages,
  currentStage,
  onClose,
  onStartDifficulty,
  onStartStage,
  onRestartCurrent,
}: NewGameModalProps) {
  const [tab, setTab] = useState<'free' | 'stage'>(
    currentStage !== undefined ? 'stage' : 'free',
  );

  if (!isOpen) return null;

  const clearedSet = new Set(clearedStages);
  const nextStage = getNextUnclearedStage(clearedStages);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="새 게임 선택">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>새 게임</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="segmented-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'free'}
            className={`seg-tab ${tab === 'free' ? 'seg-tab--active' : ''}`}
            onClick={() => setTab('free')}
          >
            난이도 선택
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stage'}
            className={`seg-tab ${tab === 'stage' ? 'seg-tab--active' : ''}`}
            onClick={() => setTab('stage')}
          >
            스테이지 ({clearedStages.length}/{STAGE_COUNT})
          </button>
        </div>

        <div className="modal-body">
          {tab === 'free' ? (
            <div className="difficulty-list">
              {DIFFICULTIES.map((diff) => {
                const meta = DIFFICULTY_META[diff];
                const diffStats = stats[diff];
                return (
                  <button
                    key={diff}
                    type="button"
                    className="difficulty-card"
                    onClick={() => {
                      onStartDifficulty(diff);
                      onClose();
                    }}
                  >
                    <div className="difficulty-card-main">
                      <span className="difficulty-name">
                        <span className={`diff-badge diff-badge--${diff}`}>
                          {meta.koLabel}
                        </span>{' '}
                        <span className="difficulty-en">{meta.label}</span>
                      </span>
                      <span className="difficulty-desc">{meta.description}</span>
                    </div>
                    <div className="difficulty-card-meta">
                      <span>클리어 {diffStats.won}회</span>
                      {diffStats.bestTimeSeconds !== null && (
                        <span>최고 {formatTime(diffStats.bestTimeSeconds)}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="stage-section">
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  onStartStage(nextStage);
                  onClose();
                }}
              >
                다음 도전: Stage {nextStage} ({DIFFICULTY_META[difficultyForStage(nextStage)].koLabel})
              </button>

              <div className="stage-grid">
                {Array.from({ length: STAGE_COUNT }, (_, i) => {
                  const stage = i + 1;
                  const cleared = clearedSet.has(stage);
                  const isNext = stage === nextStage;
                  const isCurrent = stage === currentStage;
                  return (
                    <button
                      key={stage}
                      type="button"
                      className={[
                        'stage-cell',
                        cleared ? 'stage-cell--cleared' : '',
                        isNext ? 'stage-cell--next' : '',
                        isCurrent ? 'stage-cell--current' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => {
                        onStartStage(stage);
                        onClose();
                      }}
                    >
                      <span>{stage}</span>
                      {cleared && (
                        <span className="stage-check" aria-hidden="true">
                          <CheckIcon size={11} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="modal-footer-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                onRestartCurrent();
                onClose();
              }}
            >
              현재 판 처음부터 다시 풀기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
