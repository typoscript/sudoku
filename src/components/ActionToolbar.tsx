import { useI18n } from '../i18n';
import { EraserIcon, PencilIcon, RedoIcon, UndoIcon } from './icons';

interface ActionToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  isNoteMode: boolean;
  disabled: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onToggleNoteMode: () => void;
}

export function ActionToolbar({
  canUndo,
  canRedo,
  isNoteMode,
  disabled,
  onUndo,
  onRedo,
  onErase,
  onToggleNoteMode,
}: ActionToolbarProps) {
  const { t } = useI18n();

  return (
    <div className="action-toolbar" role="toolbar" aria-label={t.toolbar.ariaLabel}>
      <button
        type="button"
        className="tool-btn"
        onClick={onUndo}
        disabled={disabled || !canUndo}
      >
        <UndoIcon size={20} />
        <span>{t.toolbar.undo}</span>
      </button>

      <button
        type="button"
        className="tool-btn"
        onClick={onRedo}
        disabled={disabled || !canRedo}
      >
        <RedoIcon size={20} />
        <span>{t.toolbar.redo}</span>
      </button>

      <button
        type="button"
        className="tool-btn"
        onClick={onErase}
        disabled={disabled}
      >
        <EraserIcon size={20} />
        <span>{t.toolbar.erase}</span>
      </button>

      <button
        type="button"
        className={`tool-btn ${isNoteMode ? 'tool-btn--active' : ''}`}
        onClick={onToggleNoteMode}
        disabled={disabled}
        aria-pressed={isNoteMode}
      >
        <span className="tool-icon-wrap">
          <PencilIcon size={20} />
          <span className={`note-badge ${isNoteMode ? 'note-badge--on' : ''}`}>
            {isNoteMode ? 'ON' : 'OFF'}
          </span>
        </span>
        <span>{t.toolbar.notes}</span>
      </button>
    </div>
  );
}
