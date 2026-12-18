import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import type { City, FavouriteSnapshot } from '../api/types';

const KEYS = {
  WELCOME_SEEN: 'uniregional:welcomeSeen',
  SAVED_CITY: 'uniregional:savedCity',
  FAVOURITES: 'uniregional:favourites',
} as const;

const KEYCHAIN_SERVICE = 'de.uniregional.app.employerToken';

export async function loadWelcomeSeen(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(KEYS.WELCOME_SEEN);
    return val === '1';
  } catch {
    return false;
  }
}

export async function saveWelcomeSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.WELCOME_SEEN, '1');
  } catch {
    // ignore storage errors
  }
}

export async function loadSavedCity(): Promise<City | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SAVED_CITY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as City;
  } catch {
    return null;
  }
}

export async function saveCity(city: City | null): Promise<void> {
  try {
    if (!city) {
      await AsyncStorage.removeItem(KEYS.SAVED_CITY);
    } else {
      await AsyncStorage.setItem(KEYS.SAVED_CITY, JSON.stringify(city));
    }
  } catch {
    // ignore storage errors
  }
}

export async function loadFavourites(): Promise<FavouriteSnapshot[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.FAVOURITES);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FavouriteSnapshot[]) : [];
  } catch {
    return [];
  }
}

export async function saveFavourites(
  items: FavouriteSnapshot[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.FAVOURITES, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export async function loadSecureToken(): Promise<string | null> {
  try {
    const creds = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    if (creds && creds.password) {
      return creds.password;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveSecureToken(token: string): Promise<void> {
  try {
    await Keychain.setGenericPassword('employer', token, {
      service: KEYCHAIN_SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK,
    });
  } catch {
    // ignore keychain errors
  }
}

export async function clearSecureToken(): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
  } catch {
    // ignore keychain errors
  }
}
