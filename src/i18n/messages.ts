import { en } from './en';
import { ko } from './ko';
import type { Locale, Messages } from './types';

export type { Locale, Messages } from './types';

const MESSAGES: Record<Locale, Messages> = { ko, en };

export const SUPPORTED_LOCALES: readonly Locale[] = ['ko', 'en'];

export function isLocale(value: unknown): value is Locale {
  return value === 'ko' || value === 'en';
}

export function detectDefaultLocale(): Locale {
  if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
    return navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  }
  return 'ko';
}

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
