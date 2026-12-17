import { useState } from 'react';
import { difficultyForStage, type Difficulty } from '../engine';
import { useI18n } from '../i18n';
import type { GameStats } from '../storage';
import { getNextUnclearedStage } from '../storage';
import { formatTime } from './format';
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
  const { t } = useI18n();
  const [tab, setTab] = useState<'free' | 'stage'>(
    currentStage !== undefined ? 'stage' : 'free',
  );

  if (!isOpen) return null;

  const clearedSet = new Set(clearedStages);
  const nextStage = getNextUnclearedStage(clearedStages);

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.newGameModal.title}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t.newGameModal.title}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.newGameModal.close}
          >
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
            {t.newGameModal.tabFree}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stage'}
            className={`seg-tab ${tab === 'stage' ? 'seg-tab--active' : ''}`}
            onClick={() => setTab('stage')}
          >
            {t.newGameModal.tabStage(clearedStages.length, STAGE_COUNT)}
          </button>
        </div>

        <div className="modal-body">
          {tab === 'free' ? (
            <div className="difficulty-list">
              {DIFFICULTIES.map((diff) => {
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
                          {t.difficultyLabel[diff]}
                        </span>{' '}
                        <span className="difficulty-en">
                          {t.difficultySubLabel[diff]}
                        </span>
                      </span>
                      <span className="difficulty-desc">
                        {t.difficultyClues[diff]}
                      </span>
                    </div>
                    <div className="difficulty-card-meta">
                      <span>{t.newGameModal.wonCount(diffStats.won)}</span>
                      {diffStats.bestTimeSeconds !== null && (
                        <span>
                          {t.newGameModal.bestTime(
                            formatTime(diffStats.bestTimeSeconds),
                          )}
                        </span>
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
                {t.newGameModal.nextChallenge(
                  nextStage,
                  t.difficultyLabel[difficultyForStage(nextStage)],
                )}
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
              {t.newGameModal.restartCurrent}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
