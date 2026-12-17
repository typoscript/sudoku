import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { colOf, indexOf, rowOf, type Digit } from '../engine';

interface UseKeyboardControlsOptions {
  enabled: boolean;
  onInputDigit: (digit: Digit) => void;
  onErase: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleNoteMode: () => void;
  onSelectIndex: Dispatch<SetStateAction<number | null>>;
  onEscape?: () => void;
}

/**
 * Hardware keyboard shortcuts for desktop & iPad keyboards:
 * 1-9 input, Backspace/Delete/0 erase, Arrow navigation, N notes, Cmd/Ctrl+Z undo/redo, Esc close modals.
 */
export function useKeyboardControls({
  enabled,
  onInputDigit,
  onErase,
  onUndo,
  onRedo,
  onToggleNoteMode,
  onSelectIndex,
  onEscape,
}: UseKeyboardControlsOptions): void {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && onEscape) {
        onEscape();
        return;
      }
      if (!enabled) return;

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        onInputDigit(Number(e.key) as Digit);
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        onErase();
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        onToggleNoteMode();
        return;
      }

      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        onSelectIndex((prev) => {
          if (prev === null) return 40;
          let r = rowOf(prev);
          let c = colOf(prev);
          if (e.key === 'ArrowUp') r = (r + 8) % 9;
          if (e.key === 'ArrowDown') r = (r + 1) % 9;
          if (e.key === 'ArrowLeft') c = (c + 8) % 9;
          if (e.key === 'ArrowRight') c = (c + 1) % 9;
          return indexOf(r, c);
        });
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    enabled,
    onInputDigit,
    onErase,
    onUndo,
    onRedo,
    onToggleNoteMode,
    onSelectIndex,
    onEscape,
  ]);
}
