import { useRef, useState } from 'react';
import { DEFAULT_MAX_MISTAKES, type Difficulty } from '../engine';
import type { PersistedData, ThemeMode, UserSettings } from '../storage';
import { exportDataToJson } from '../storage';
import { DIFFICULTY_META, formatTime } from './format';
import { CloseIcon } from './icons';

interface SettingsStatsModalProps {
  isOpen: boolean;
  persisted: PersistedData;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onImportJson: (raw: string) => { ok: true } | { ok: false; error: string };
}

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const THEME_OPTIONS: readonly { value: ThemeMode; label: string }[] = [
  { value: 'system', label: '시스템' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
];

export function SettingsStatsModal({
  isOpen,
  persisted,
  onClose,
  onUpdateSettings,
  onImportJson,
}: SettingsStatsModalProps) {
  const [tab, setTab] = useState<'stats' | 'settings'>('stats');
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; message: string } | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const { stats, settings, clearedStages } = persisted;
  const totalWon = DIFFICULTIES.reduce((acc, d) => acc + stats[d].won, 0);

  function handleDownloadJson() {
    const json = exportDataToJson(persisted);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `sudoku-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', message: '백업 JSON 파일을 다운로드했습니다.' });
  }

  async function handleCopyJson() {
    const json = exportDataToJson(persisted);
    try {
      await navigator.clipboard.writeText(json);
      setFeedback({ type: 'ok', message: '백업 JSON을 클립보드에 복사했습니다.' });
    } catch {
      setFeedback({ type: 'error', message: '클립보드 복사에 실패했습니다. 파일 다운로드를 이용해주세요.' });
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportJson(content);
      if (result.ok) {
        setFeedback({ type: 'ok', message: '백업 데이터를 성공적으로 복원했습니다.' });
      } else {
        setFeedback({ type: 'error', message: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleImportFromText() {
    if (!importText.trim()) return;
    const result = onImportJson(importText);
    if (result.ok) {
      setImportText('');
      setFeedback({ type: 'ok', message: '백업 데이터를 성공적으로 복원했습니다.' });
    } else {
      setFeedback({ type: 'error', message: result.error });
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="통계 및 설정">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>통계 및 설정</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="segmented-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stats'}
            className={`seg-tab ${tab === 'stats' ? 'seg-tab--active' : ''}`}
            onClick={() => setTab('stats')}
          >
            통계
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'settings'}
            className={`seg-tab ${tab === 'settings' ? 'seg-tab--active' : ''}`}
            onClick={() => setTab('settings')}
          >
            설정 · 백업
          </button>
        </div>

        <div className="modal-body">
          {tab === 'stats' ? (
            <div className="stats-section">
              <div className="stats-summary-grid">
                <div className="summary-box">
                  <span className="summary-value">{totalWon}</span>
                  <span className="summary-label">총 클리어</span>
                </div>
                <div className="summary-box">
                  <span className="summary-value">{clearedStages.length}</span>
                  <span className="summary-label">클리어 스테이지</span>
                </div>
              </div>

              <div className="stats-table">
                {DIFFICULTIES.map((diff) => {
                  const s = stats[diff];
                  const winRate =
                    s.played > 0 ? Math.round((s.won / s.played) * 100) : 0;
                  const avgTime =
                    s.won > 0 ? Math.round(s.totalTimeSeconds / s.won) : null;
                  return (
                    <div key={diff} className="stats-row">
                      <div className="stats-row-header">
                        <strong>{DIFFICULTY_META[diff].koLabel}</strong>
                        <span className="stats-winrate">
                          {s.won}/{s.played} ({winRate}%)
                        </span>
                      </div>
                      <div className="stats-row-metrics">
                        <span>
                          최고 {s.bestTimeSeconds !== null ? formatTime(s.bestTimeSeconds) : '--:--'}
                        </span>
                        <span>
                          평균 {avgTime !== null ? formatTime(avgTime) : '--:--'}
                        </span>
                        <span>연승 {s.currentStreak} (최고 {s.bestStreak})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="settings-section">
              <div className="setting-block">
                <div className="setting-title">화면 테마</div>
                <div className="segmented-tabs segmented-tabs--3" role="radiogroup" aria-label="화면 테마 선택">
                  {THEME_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={settings.theme === opt.value}
                      className={`seg-tab ${settings.theme === opt.value ? 'seg-tab--active' : ''}`}
                      onClick={() => onUpdateSettings({ theme: opt.value })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="setting-row">
                <div>
                  <div className="setting-title">실수 {DEFAULT_MAX_MISTAKES}회 제한</div>
                  <div className="setting-desc">끄면 실수 횟수만 카운트하고 게임오버 없음</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.maxMistakes !== null}
                  onChange={(e) =>
                    onUpdateSettings({
                      maxMistakes: e.target.checked ? DEFAULT_MAX_MISTAKES : null,
                    })
                  }
                />
              </label>

              <label className="setting-row">
                <div>
                  <div className="setting-title">같은 숫자 하이라이트</div>
                  <div className="setting-desc">선택한 숫자와 동일한 칸·메모 강조</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.highlightSameDigit}
                  onChange={(e) =>
                    onUpdateSettings({ highlightSameDigit: e.target.checked })
                  }
                />
              </label>

              <label className="setting-row">
                <div>
                  <div className="setting-title">메모 자동 정리</div>
                  <div className="setting-desc">숫자 입력 시 같은 행·열·박스 메모 자동 제거</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoCleanNotes}
                  onChange={(e) =>
                    onUpdateSettings({ autoCleanNotes: e.target.checked })
                  }
                />
              </label>

              <div className="backup-box">
                <h3>데이터 백업 / 복원 (JSON)</h3>
                <div className="backup-actions">
                  <button type="button" className="secondary-btn" onClick={handleDownloadJson}>
                    JSON 파일 내보내기
                  </button>
                  <button type="button" className="secondary-btn" onClick={handleCopyJson}>
                    클립보드 복사
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  JSON 파일 불러오기
                </button>

                <div className="import-paste">
                  <textarea
                    rows={3}
                    placeholder="또는 복사한 백업 JSON을 여기에 붙여넣으세요"
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="primary-btn"
                    disabled={!importText.trim()}
                    onClick={handleImportFromText}
                  >
                    텍스트에서 복원
                  </button>
                </div>

                {feedback && (
                  <p className={`feedback-msg feedback-msg--${feedback.type}`}>
                    {feedback.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
