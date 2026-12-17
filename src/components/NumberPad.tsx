import { DIGITS, type Digit } from '../engine';
import { useI18n } from '../i18n';

interface NumberPadProps {
  remainingCounts: Record<Digit, number>;
  isNoteMode: boolean;
  disabled: boolean;
  onInputDigit: (digit: Digit) => void;
}

export function NumberPad({
  remainingCounts,
  isNoteMode,
  disabled,
  onInputDigit,
}: NumberPadProps) {
  const { t } = useI18n();

  return (
    <div className="number-pad" role="group" aria-label={t.numpad.ariaLabel}>
      {DIGITS.map((digit) => {
        const remaining = remainingCounts[digit];
        const isCompleted = remaining === 0;
        return (
          <button
            key={digit}
            type="button"
            className={[
              'num-btn',
              isNoteMode ? 'num-btn--note' : '',
              isCompleted ? 'num-btn--done' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            disabled={disabled || (isCompleted && !isNoteMode)}
            onClick={() => onInputDigit(digit)}
            aria-label={t.numpad.digitAria(digit, remaining)}
          >
            <span className="num-btn-digit">{digit}</span>
            <span className="num-btn-count">{remaining}</span>
          </button>
        );
      })}
    </div>
  );
}
