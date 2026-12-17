import { DIGITS, type Digit } from '../engine';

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
  return (
    <div className="number-pad" role="group" aria-label="숫자 입력 패드">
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
            aria-label={`숫자 ${digit} (${remaining}개 남음)`}
          >
            <span className="num-btn-digit">{digit}</span>
            <span className="num-btn-count">{remaining}</span>
          </button>
        );
      })}
    </div>
  );
}
