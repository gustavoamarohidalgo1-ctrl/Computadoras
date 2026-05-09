import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  username: string;
  name: string;
  profilePic?: string;
  pcCoins: number;
}

export type UserLevel = 'Bronce' | 'Plata' | 'Oro' | 'Diamante';

interface AuthContextType {
  user: User | null;
  isGuest: boolean;
  login: (username: string, name?: string) => Promise<void>;
  continueAsGuest: () => void;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  isLoading: boolean;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
  level: UserLevel;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
        const onboarded = await AsyncStorage.getItem('hasSeenOnboarding');
        if (onboarded === 'true') {
          setHasSeenOnboarding(true);
        }
      } catch (error) {
        console.error('Failed to load auth data', error);
      } finally {
        setIsLoading(false);
        setIsInitialLoad(false);
      }
    };
    loadData();
  }, []);

  // Sync user state to storage reactively
  useEffect(() => {
    if (!isInitialLoad) {
      if (user) {
        AsyncStorage.setItem('user', JSON.stringify(user));
        setIsGuest(false);
      } else if (!isGuest) {
        AsyncStorage.removeItem('user');
      }
    }
  }, [user, isInitialLoad, isGuest]);

  const completeOnboarding = useCallback(async () => {
    setHasSeenOnboarding(true);
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
  }, []);

  const login = useCallback(async (username: string, name: string = '') => {
    const newUser: User = { username, name: name || username, pcCoins: 0 };
    setUser(newUser);
    setIsGuest(false);
  }, []);

  const continueAsGuest = useCallback(() => {
    setIsGuest(true);
    setUser(null);
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    setIsGuest(false);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  }, []);

  const addCoins = useCallback(async (amount: number) => {
    setUser(prev => prev ? { ...prev, pcCoins: prev.pcCoins + amount } : null);
  }, []);

  const level = useMemo((): UserLevel => {
    if (!user) return 'Bronce';
    const coins = user.pcCoins;
    if (coins >= 5000) return 'Diamante';
    if (coins >= 2000) return 'Oro';
    if (coins >= 500) return 'Plata';
    return 'Bronce';
  }, [user]);

  return (
    <AuthContext.Provider value={{ 
      user, isGuest, login, continueAsGuest, logout, updateProfile, addCoins, 
      isLoading, hasSeenOnboarding, completeOnboarding, level 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
