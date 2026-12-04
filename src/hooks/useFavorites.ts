import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'crypto_price_tracker.favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then(raw => {
        if (!alive || !raw) {
          return;
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setFavorites(parsed.filter((x): x is string => typeof x === 'string'));
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: string[]) => {
    setFavorites(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const isFavorite = useCallback(
    (symbol: string) => favorites.includes(symbol),
    [favorites],
  );

  const toggleFavorite = useCallback(
    (symbol: string) => {
      persist(
        favorites.includes(symbol)
          ? favorites.filter(s => s !== symbol)
          : [...favorites, symbol],
      );
    },
    [favorites, persist],
  );

  return { favorites, isFavorite, toggleFavorite };
}
