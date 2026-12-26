import React, { createContext, useContext, useState } from 'react';
import { TAMIL_NADU_CITIES } from '../constants';
import { CityOption } from '../types';

const CITY_STORAGE_KEY = 'fixmate_selected_city';

interface LocationContextValue {
  city: string;
  setCity: (city: string) => void;
  cities: CityOption[];
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [city, setCityState] = useState<string>(() => {
    try {
      return localStorage.getItem(CITY_STORAGE_KEY) || 'Karur';
    } catch {
      return 'Karur';
    }
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const setCity = (nextCity: string) => {
    setCityState(nextCity);
    try {
      localStorage.setItem(CITY_STORAGE_KEY, nextCity);
    } catch {
      // ignore
    }
  };

  return (
    <LocationContext.Provider
      value={{
        city,
        setCity,
        cities: TAMIL_NADU_CITIES,
        isModalOpen,
        openModal: () => setIsModalOpen(true),
        closeModal: () => setIsModalOpen(false),
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationCity() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationCity must be used within LocationProvider');
  return ctx;
}

