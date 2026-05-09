import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product } from '../data/products';

interface CompareContextType {
  comparisonItems: Product[];
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  clearComparison: () => void;
  isComparing: (productId: string) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [comparisonItems, setComparisonItems] = useState<Product[]>([]);

  const addToCompare = useCallback((product: Product) => {
    setComparisonItems(prev => {
      if (prev.find(item => item.id === product.id)) return prev;
      if (prev.length >= 2) {
        return [prev[1], product]; // Keep only the last two
      }
      return [...prev, product];
    });
  }, []);

  const removeFromCompare = useCallback((productId: string) => {
    setComparisonItems(prev => prev.filter(item => item.id !== productId));
  }, []);

  const clearComparison = useCallback(() => {
    setComparisonItems([]);
  }, []);

  const isComparing = useCallback((productId: string) => {
    return comparisonItems.some(item => item.id === productId);
  }, [comparisonItems]);

  return (
    <CompareContext.Provider value={{ 
      comparisonItems, addToCompare, removeFromCompare, clearComparison, isComparing 
    }}>
      {children}
    </CompareContext.Provider>
  );
}

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context) throw new Error('useCompare must be used within a CompareProvider');
  return context;
};
