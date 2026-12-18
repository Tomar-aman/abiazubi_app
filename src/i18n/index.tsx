import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { publicGet } from '../api/client';
import { getLocales } from 'react-native-localize';
import { de, Dictionary, TranslationKey } from './de';
import { en } from './en';

export type Language = 'de' | 'en';

/** Language the app always starts in. */
export const DEFAULT_LANGUAGE: Language = 'de';

/** Language setting from the admin panel (Settings → App language). */
export type LanguageSetting = Language | 'device';
const STORAGE_KEY = 'uniregional:language';

/** German, or English when the phone's language is English. */
export function detectDeviceLanguage(): Language {
  try {
    const locales = getLocales();
    const primary = locales?.[0]?.languageCode?.toLowerCase();
    return primary === 'en' ? 'en' : 'de';
  } catch {
    return 'de';
  }
}

interface I18nContextValue {
  lang: Language;
  dict: Dictionary;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'de',
  dict: de,
  t: (key: TranslationKey) => de[key],
});

function resolve(setting: LanguageSetting | null): Language {
  if (setting === 'de' || setting === 'en') {
    return setting;
  }
  return setting === 'device' ? detectDeviceLanguage() : DEFAULT_LANGUAGE;
}

/**
 * The language is set in the admin panel (GET /api/public/app-config).
 * The last value is kept on the device, so the app starts in it even offline,
 * and it is fetched again whenever the app comes back to the foreground.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [setting, setSetting] = useState<LanguageSetting | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(v => {
        if (v === 'de' || v === 'en' || v === 'device') {
          setSetting(cur => cur ?? v);
        }
      })
      .catch(() => undefined);
  }, []);

  const config = useQuery({
    queryKey: ['appConfig'],
    queryFn: () => publicGet<{ language: LanguageSetting }>('/app-config'),
    staleTime: 0,
    retry: 1,
  });
  const { refetch } = config;

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refetch();
      }
    });
    return () => sub.remove();
  }, [refetch]);

  const remote = config.data?.language;
  useEffect(() => {
    if (remote) {
      setSetting(remote);
      AsyncStorage.setItem(STORAGE_KEY, remote).catch(() => undefined);
    }
  }, [remote]);

  const lang = resolve(setting);
  const value = useMemo<I18nContextValue>(() => {
    const dict = lang === 'en' ? en : de;
    const t = (key: TranslationKey, vars?: Record<string, string | number>) => {
      let text = dict[key] ?? de[key];
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(`{${k}}`, String(v));
        }
      }
      return text;
    };
    return { lang, dict, t };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT() {
  return useContext(I18nContext);
}
