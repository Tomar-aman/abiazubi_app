import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import { useT } from '../i18n';
import { publicGet } from './client';

/** Screen texts managed in the admin panel (App screens → Screen texts). */
export type ScreenTextKey =
  | 'welcomePill'
  | 'startTitle'
  | 'startBody'
  | 'startCardTitle'
  | 'startCardSub'
  | 'startSearchBtn'
  | 'companiesHeadTitle'
  | 'companiesHeadSub'
  | 'jobsHeadTitle'
  | 'jobsHeadSub'
  | 'favoritesTitle'
  | 'favoritesSub';

type ScreenTexts = Partial<Record<ScreenTextKey, string>>;

const STORAGE_KEY = 'screenTexts';

/**
 * Returns a getter for a screen text. The admin texts are German, so they
 * are used only while the app is in German; otherwise (and until they are
 * loaded) the app's own translations are shown. The last texts are kept on
 * the device so the app starts with them.
 */
export function useScreenText() {
  const { t, lang } = useT();
  const [cached, setCached] = useState<ScreenTexts | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(v => v && setCached(JSON.parse(v)))
      .catch(() => undefined);
  }, []);

  const { data } = useQuery({
    queryKey: ['screenTexts'],
    queryFn: () => publicGet<ScreenTexts>('/screen-texts'),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  useEffect(() => {
    if (data) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(
        () => undefined,
      );
    }
  }, [data]);

  const texts = data ?? cached;
  return (key: ScreenTextKey): string => {
    const remote = lang === 'de' ? texts?.[key]?.trim() : undefined;
    if (remote) {
      return remote;
    }
    return key === 'startTitle' ? `${t('startTitlePrefix')}Abi Azubi` : t(key);
  };
}
