import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../data/products';
import { initDB, getOrdersFromDB, saveOrderToDB } from '../utils/database';
import { useAuth } from './AuthContext';

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  discountApplied?: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  total: number;
  subtotal: number;
  discount: number;
  itemCount: number;
  orders: Order[];
  checkout: () => Promise<void>;
  isLoadingOrders: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [discount, setDiscount] = useState(0);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const { addCoins } = useAuth();

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const storedCart = await AsyncStorage.getItem('cart');
        if (storedCart) setItems(JSON.parse(storedCart));

        await initDB();
        const history = await getOrdersFromDB();
        setOrders(history);
      } catch (error) {
        console.error('Failed to load initial data', error);
      } finally {
        setIsLoadingOrders(false);
        setIsInitialLoad(false);
      }
    };
    loadInitialData();
  }, []);

  // Sync cart to storage whenever it changes (except on initial load)
  useEffect(() => {
    if (!isInitialLoad) {
      AsyncStorage.setItem('cart', JSON.stringify(items));
    }
  }, [items, isInitialLoad]);

  const addItem = useCallback((product: Product) => {
    setItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems(prev => {
      if (quantity <= 0) {
        return prev.filter(item => item.id !== productId);
      }
      return prev.map(item =>
        item.id === productId ? { ...item, quantity } : item
      );
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscount(0);
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const upperCode = code.toUpperCase();
    if (upperCode === 'PCMASTER') {
      setDiscount(0.1); // 10% off
      return { success: true, message: 'Cupón del 10% aplicado!' };
    }
    if (upperCode === 'NUEVO20') {
      setDiscount(0.2); // 20% off
      return { success: true, message: '¡Bienvenido! Cupón del 20% aplicado!' };
    }
    return { success: false, message: 'Código inválido.' };
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const total = useMemo(() => subtotal * (1 - discount), [subtotal, discount]);
  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const checkout = useCallback(async () => {
    if (items.length === 0) return;
    
    const newOrder: Order = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      items: [...items],
      total: total,
      discountApplied: discount
    };
    
    try {
      await saveOrderToDB(newOrder);
      setOrders(prev => [newOrder, ...prev]);
      
      const coinsEarned = Math.floor(total / 10);
      await addCoins(coinsEarned);

      clearCart();
    } catch (err) {
      console.error('Checkout failed', err);
    }
  }, [items, total, discount, clearCart, addCoins]);

  return (
    <CartContext.Provider value={{ 
      items, addItem, removeItem, updateQuantity, clearCart, applyCoupon,
      total, subtotal, discount, itemCount, orders, checkout, isLoadingOrders
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
