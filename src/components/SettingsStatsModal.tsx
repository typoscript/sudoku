import { useRef, useState } from 'react';
import { DEFAULT_MAX_MISTAKES, type Difficulty } from '../engine';
import { useI18n, type Locale } from '../i18n';
import type { PersistedData, ThemeMode, UserSettings } from '../storage';
import { exportDataToJson } from '../storage';
import { formatTime } from './format';
import { CloseIcon } from './icons';

interface SettingsStatsModalProps {
  isOpen: boolean;
  persisted: PersistedData;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onImportJson: (raw: string) => { ok: true } | { ok: false; error: string };
}

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const LANGUAGE_OPTIONS: readonly { value: Locale; label: string }[] = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
];

export function SettingsStatsModal({
  isOpen,
  persisted,
  onClose,
  onUpdateSettings,
  onImportJson,
}: SettingsStatsModalProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<'stats' | 'settings'>('stats');
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const { stats, settings, clearedStages } = persisted;
  const totalWon = DIFFICULTIES.reduce((acc, d) => acc + stats[d].won, 0);

  const themeOptions: readonly { value: ThemeMode; label: string }[] = [
    { value: 'system', label: t.settingsModal.themeSystem },
    { value: 'light', label: t.settingsModal.themeLight },
    { value: 'dark', label: t.settingsModal.themeDark },
  ];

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
    setFeedback({ type: 'ok', message: t.settingsModal.feedbackDownloaded });
  }

  async function handleCopyJson() {
    const json = exportDataToJson(persisted);
    try {
      await navigator.clipboard.writeText(json);
      setFeedback({ type: 'ok', message: t.settingsModal.feedbackCopied });
    } catch {
      setFeedback({
        type: 'error',
        message: t.settingsModal.feedbackCopyFailed,
      });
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
        setFeedback({ type: 'ok', message: t.settingsModal.feedbackRestored });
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
      setFeedback({ type: 'ok', message: t.settingsModal.feedbackRestored });
    } else {
      setFeedback({ type: 'error', message: result.error });
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsModal.title}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t.settingsModal.title}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.settingsModal.close}
          >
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
            {t.settingsModal.tabStats}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'settings'}
            className={`seg-tab ${tab === 'settings' ? 'seg-tab--active' : ''}`}
            onClick={() => setTab('settings')}
          >
            {t.settingsModal.tabSettings}
          </button>
        </div>

        <div className="modal-body">
          {tab === 'stats' ? (
            <div className="stats-section">
              <div className="stats-summary-grid">
                <div className="summary-box">
                  <span className="summary-value">{totalWon}</span>
                  <span className="summary-label">{t.settingsModal.totalWins}</span>
                </div>
                <div className="summary-box">
                  <span className="summary-value">{clearedStages.length}</span>
                  <span className="summary-label">{t.settingsModal.stagesCleared}</span>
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
                        <strong>{t.difficultyLabel[diff]}</strong>
                        <span className="stats-winrate">
                          {s.won}/{s.played} ({winRate}%)
                        </span>
                      </div>
                      <div className="stats-row-metrics">
                        <span>
                          {t.settingsModal.best}{' '}
                          {s.bestTimeSeconds !== null
                            ? formatTime(s.bestTimeSeconds)
                            : '--:--'}
                        </span>
                        <span>
                          {t.settingsModal.avg}{' '}
                          {avgTime !== null ? formatTime(avgTime) : '--:--'}
                        </span>
                        <span>
                          {t.settingsModal.streak(s.currentStreak, s.bestStreak)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="settings-section">
              <div className="setting-block">
                <div className="setting-title">{t.settingsModal.languageTitle}</div>
                <div
                  className="segmented-tabs segmented-tabs--inline"
                  role="radiogroup"
                  aria-label={t.settingsModal.languageTitle}
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={settings.locale === opt.value}
                      className={`seg-tab ${settings.locale === opt.value ? 'seg-tab--active' : ''}`}
                      onClick={() => onUpdateSettings({ locale: opt.value })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="setting-block">
                <div className="setting-title">{t.settingsModal.themeTitle}</div>
                <div
                  className="segmented-tabs segmented-tabs--3"
                  role="radiogroup"
                  aria-label={t.settingsModal.themeTitle}
                >
                  {themeOptions.map((opt) => (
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
                  <div className="setting-title">
                    {t.settingsModal.mistakeLimitTitle(DEFAULT_MAX_MISTAKES)}
                  </div>
                  <div className="setting-desc">
                    {t.settingsModal.mistakeLimitDesc}
                  </div>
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
                  <div className="setting-title">
                    {t.settingsModal.highlightSameTitle}
                  </div>
                  <div className="setting-desc">
                    {t.settingsModal.highlightSameDesc}
                  </div>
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
                  <div className="setting-title">
                    {t.settingsModal.autoCleanNotesTitle}
                  </div>
                  <div className="setting-desc">
                    {t.settingsModal.autoCleanNotesDesc}
                  </div>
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
                <h3>{t.settingsModal.backupTitle}</h3>
                <div className="backup-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleDownloadJson}
                  >
                    {t.settingsModal.exportFile}
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleCopyJson}
                  >
                    {t.settingsModal.copyClipboard}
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
                  {t.settingsModal.importFile}
                </button>

                <div className="import-paste">
                  <textarea
                    rows={3}
                    placeholder={t.settingsModal.importPlaceholder}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="primary-btn"
                    disabled={!importText.trim()}
                    onClick={handleImportFromText}
                  >
                    {t.settingsModal.restoreFromText}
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
