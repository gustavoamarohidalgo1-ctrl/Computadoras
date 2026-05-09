import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getFavoritesFromDB, addFavoriteToDB, removeFavoriteFromDB } from '../utils/database';

interface WishlistContextType {
  favoriteIds: string[];
  toggleFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    const loadFavorites = async () => {
      const ids = await getFavoritesFromDB();
      setFavoriteIds(ids);
    };
    loadFavorites();
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    setFavoriteIds(prev => {
      const exists = prev.includes(id);
      if (exists) {
        removeFavoriteFromDB(id);
        return prev.filter(item => item !== id);
      } else {
        addFavoriteToDB(id);
        return [...prev, id];
      }
    });
  }, []);

  const isFavorite = useCallback((id: string) => favoriteIds.includes(id), [favoriteIds]);

  return (
    <WishlistContext.Provider value={{ favoriteIds, toggleFavorite, isFavorite }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};
