import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { City, Company, FavouriteSnapshot, Job } from '../api/types';
import { formatCities } from '../utils/format';
import {
  loadFavourites,
  loadSavedCity,
  loadWelcomeSeen,
  saveCity,
  saveFavourites,
  saveWelcomeSeen,
} from './storage';

interface AppDataContextValue {
  hydrated: boolean;
  welcomeSeen: boolean;
  markWelcomeSeen: () => Promise<void>;
  selectedCity: City | null;
  setSelectedCity: (city: City | null) => Promise<void>;
  favourites: FavouriteSnapshot[];
  isFavourite: (type: 'job' | 'company', id: string) => boolean;
  toggleCompanyFavourite: (
    company: Pick<
      Company,
      '_id' | 'name' | 'cities' | 'logo' | 'phone' | 'mobile' | 'email'
    >,
  ) => void;
  toggleJobFavourite: (
    job: Pick<
      Job,
      '_id' | 'title' | 'company' | 'jobTypes' | 'applicationEmail' | 'phone'
    >,
  ) => void;
  removeFavourite: (type: 'job' | 'company', id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [welcomeSeen, setWelcomeSeen] = useState(false);
  const [selectedCity, setSelectedCityState] = useState<City | null>(null);
  const [favourites, setFavourites] = useState<FavouriteSnapshot[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [seen, city, favs] = await Promise.all([
        loadWelcomeSeen(),
        loadSavedCity(),
        loadFavourites(),
      ]);
      if (!active) {
        return;
      }
      setWelcomeSeen(seen);
      setSelectedCityState(city);
      setFavourites(favs);
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const markWelcomeSeen = useCallback(async () => {
    setWelcomeSeen(true);
    await saveWelcomeSeen();
  }, []);

  const setSelectedCity = useCallback(async (city: City | null) => {
    setSelectedCityState(city);
    await saveCity(city);
  }, []);

  const isFavourite = useCallback(
    (type: 'job' | 'company', id: string) =>
      favourites.some(f => f.type === type && f.id === id),
    [favourites],
  );

  const removeFavourite = useCallback((type: 'job' | 'company', id: string) => {
    setFavourites(prev => {
      const next = prev.filter(f => !(f.type === type && f.id === id));
      saveFavourites(next);
      return next;
    });
  }, []);

  const toggleCompanyFavourite = useCallback(
    (
      company: Pick<
        Company,
        '_id' | 'name' | 'cities' | 'logo' | 'phone' | 'mobile' | 'email'
      >,
    ) => {
      setFavourites(prev => {
        const exists = prev.some(
          f => f.type === 'company' && f.id === company._id,
        );
        const next = exists
          ? prev.filter(f => !(f.type === 'company' && f.id === company._id))
          : [
              {
                type: 'company' as const,
                id: company._id,
                title: company.name,
                subtitle: formatCities(company.cities),
                cities: (company.cities || []).map(c => c.name),
                logoUrl: company.logo?.url ?? null,
                phone: company.phone || company.mobile || '',
                email: company.email || '',
                jobType: '',
                savedAt: Date.now(),
              },
              ...prev,
            ];
        saveFavourites(next);
        return next;
      });
    },
    [],
  );

  const toggleJobFavourite = useCallback(
    (
      job: Pick<
        Job,
        '_id' | 'title' | 'company' | 'jobTypes' | 'applicationEmail' | 'phone'
      >,
    ) => {
      setFavourites(prev => {
        const exists = prev.some(f => f.type === 'job' && f.id === job._id);
        const next = exists
          ? prev.filter(f => !(f.type === 'job' && f.id === job._id))
          : [
              {
                type: 'job' as const,
                id: job._id,
                title: job.title,
                subtitle: job.company?.name || '',
                cities: (job.company?.cities || []).map(c => c.name),
                logoUrl: job.company?.logo?.url ?? null,
                phone: job.phone || job.company?.phone || '',
                email: job.applicationEmail || job.company?.email || '',
                jobType: job.jobTypes?.[0]?.name || '',
                savedAt: Date.now(),
              },
              ...prev,
            ];
        saveFavourites(next);
        return next;
      });
    },
    [],
  );

  return (
    <AppDataContext.Provider
      value={{
        hydrated,
        welcomeSeen,
        markWelcomeSeen,
        selectedCity,
        setSelectedCity,
        favourites,
        isFavourite,
        toggleCompanyFavourite,
        toggleJobFavourite,
        removeFavourite,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
