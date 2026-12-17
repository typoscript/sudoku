import { createContext, useContext, useEffect, type ReactNode } from 'react';
import {
  SUPPORTED_LOCALES,
  detectDefaultLocale,
  getMessages,
  isLocale,
  type Locale,
  type Messages,
} from './messages';

export {
  SUPPORTED_LOCALES,
  detectDefaultLocale,
  getMessages,
  isLocale,
  type Locale,
  type Messages,
};

interface I18nContextValue {
  locale: Locale;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'ko',
  t: getMessages('ko'),
});

interface I18nProviderProps {
  locale: Locale;
  children: ReactNode;
}

export function I18nProvider({ locale, children }: I18nProviderProps) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, t: getMessages(locale) }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
