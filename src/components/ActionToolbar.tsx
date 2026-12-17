import { AutoNotesIcon, EraserIcon, HintIcon, PencilIcon, RedoIcon, UndoIcon } from './icons';

interface ActionToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  isNoteMode: boolean;
  disabled: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onErase: () => void;
  onToggleNoteMode: () => void;
  onAutoNotes: () => void;
  onHint: () => void;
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
  onAutoNotes,
  onHint,
}: ActionToolbarProps) {
  return (
    <div className="action-toolbar" role="toolbar" aria-label="게임 도구">
      <button
        type="button"
        className="tool-btn"
        onClick={onUndo}
        disabled={disabled || !canUndo}
      >
        <UndoIcon size={19} />
        <span>실행취소</span>
      </button>

      <button
        type="button"
        className="tool-btn"
        onClick={onRedo}
        disabled={disabled || !canRedo}
      >
        <RedoIcon size={19} />
        <span>다시실행</span>
      </button>

      <button
        type="button"
        className="tool-btn"
        onClick={onErase}
        disabled={disabled}
      >
        <EraserIcon size={19} />
        <span>지우기</span>
      </button>

      <button
        type="button"
        className={`tool-btn ${isNoteMode ? 'tool-btn--active' : ''}`}
        onClick={onToggleNoteMode}
        disabled={disabled}
        aria-pressed={isNoteMode}
      >
        <span className="tool-icon-wrap">
          <PencilIcon size={19} />
          <span className={`note-badge ${isNoteMode ? 'note-badge--on' : ''}`}>
            {isNoteMode ? 'ON' : 'OFF'}
          </span>
        </span>
        <span>메모</span>
      </button>

      <button
        type="button"
        className="tool-btn"
        onClick={onAutoNotes}
        disabled={disabled}
        title="모든 빈칸에 가능한 후보 메모 자동 채우기"
      >
        <AutoNotesIcon size={19} />
        <span>자동메모</span>
      </button>

      <button
        type="button"
        className="tool-btn"
        onClick={onHint}
        disabled={disabled}
      >
        <HintIcon size={19} />
        <span>힌트</span>
      </button>
    </div>
  );
}
