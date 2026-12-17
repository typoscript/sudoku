import type { Difficulty } from '../engine';

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; koLabel: string; description: string }
> = {
  easy: { label: 'Easy', koLabel: '쉬움', description: '38~42 힌트' },
  medium: { label: 'Medium', koLabel: '보통', description: '32~35 힌트' },
  hard: { label: 'Hard', koLabel: '어려움', description: '27~30 힌트' },
  expert: { label: 'Expert', koLabel: '전문가', description: '22~26 힌트' },
};

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}
