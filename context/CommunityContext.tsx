import React, { createContext, useContext, useState, useCallback } from 'react';
import { getReviewsFromDB, saveReviewToDB, DBReviewRow } from '../utils/database';

interface CommunityContextType {
  reviews: Record<string, DBReviewRow[]>;
  loadReviews: (productId: string) => Promise<void>;
  addReview: (productId: string, username: string, rating: number, comment: string) => Promise<void>;
  getAverageRating: (productId: string) => number;
}

const CommunityContext = createContext<CommunityContextType | undefined>(undefined);

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [reviews, setReviews] = useState<Record<string, DBReviewRow[]>>({});

  const loadReviews = useCallback(async (productId: string) => {
    const data = await getReviewsFromDB(productId);
    setReviews(prev => ({ ...prev, [productId]: data }));
  }, []);

  const addReview = useCallback(async (productId: string, username: string, rating: number, comment: string) => {
    const newReview: DBReviewRow = {
      id: Date.now().toString(),
      productId,
      username,
      rating,
      comment,
      date: new Date().toISOString(),
    };
    
    await saveReviewToDB(newReview);
    setReviews(prev => ({
      ...prev,
      [productId]: [newReview, ...(prev[productId] || [])]
    }));
  }, []);

  const getAverageRating = useCallback((productId: string) => {
    const productReviews = reviews[productId];
    if (!productReviews || productReviews.length === 0) return 0;
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / productReviews.length;
  }, [reviews]);

  return (
    <CommunityContext.Provider value={{ reviews, loadReviews, addReview, getAverageRating }}>
      {children}
    </CommunityContext.Provider>
  );
}

export const useCommunity = () => {
  const context = useContext(CommunityContext);
  if (!context) throw new Error('useCommunity must be used within CommunityProvider');
  return context;
};
