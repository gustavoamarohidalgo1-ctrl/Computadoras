import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColor = '#007AFF' | '#34C759' | '#FF9500' | '#AF52DE' | '#00FF41';
export type RadiusStyle = 'modern' | 'classic';
export type SkinType = 'standard' | 'cyberpunk' | 'retro';

interface ThemeContextType {
  mode: ThemeMode;
  accentColor: AccentColor;
  radiusStyle: RadiusStyle;
  skin: SkinType;
  isBlueLightFilter: boolean;
  isEcoMode: boolean;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => Promise<void>;
  setAccentColor: (color: AccentColor) => Promise<void>;
  setRadiusStyle: (style: RadiusStyle) => Promise<void>;
  setSkin: (skin: SkinType) => Promise<void>;
  setBlueLightFilter: (active: boolean) => void;
  setEcoMode: (active: boolean) => Promise<void>;
  colors: {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    primary: string;
    border: string;
  };
  borderRadius: number;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const [accentColor, setAccentColorState] = useState<AccentColor>('#007AFF');
  const [radiusStyle, setRadiusStyleState] = useState<RadiusStyle>('modern');
  const [skin, setSkinState] = useState<SkinType>('standard');
  const [isBlueLightFilter, setIsBlueLightFilter] = useState(false);
  const [isEcoMode, setIsEcoModeState] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const storedTheme = await AsyncStorage.getItem('theme');
      if (storedTheme) setMode(storedTheme as ThemeMode);

      const storedAccent = await AsyncStorage.getItem('accentColor');
      if (storedAccent) setAccentColorState(storedAccent as AccentColor);

      const storedRadius = await AsyncStorage.getItem('radiusStyle');
      if (storedRadius) setRadiusStyleState(storedRadius as RadiusStyle);

      const storedSkin = await AsyncStorage.getItem('skin');
      if (storedSkin) setSkinState(storedSkin as SkinType);

      const storedEco = await AsyncStorage.getItem('isEcoMode');
      if (storedEco) setIsEcoModeState(storedEco === 'true');
    } catch (e) {
      console.error('Failed to load theme settings', e);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const setTheme = useCallback(async (newMode: ThemeMode) => {
    setMode(newMode);
    await AsyncStorage.setItem('theme', newMode);
  }, []);

  const setAccentColor = useCallback(async (color: AccentColor) => {
    setAccentColorState(color);
    await AsyncStorage.setItem('accentColor', color);
  }, []);

  const setRadiusStyle = useCallback(async (style: RadiusStyle) => {
    setRadiusStyleState(style);
    await AsyncStorage.setItem('radiusStyle', style);
  }, []);

  const setSkin = useCallback(async (newSkin: SkinType) => {
    setSkinState(newSkin);
    if (newSkin === 'cyberpunk') {
      setAccentColorState('#00FF41');
      setMode('dark');
    }
    await AsyncStorage.setItem('skin', newSkin);
  }, []);

  const setBlueLightFilter = useCallback((active: boolean) => {
    setIsBlueLightFilter(active);
  }, []);

  const setEcoMode = useCallback(async (active: boolean) => {
    setIsEcoModeState(active);
    await AsyncStorage.setItem('isEcoMode', active ? 'true' : 'false');
  }, []);

  const isDark = isEcoMode || skin === 'cyberpunk' ? true : (mode === 'system' ? systemScheme === 'dark' : mode === 'dark');

  const colors = useMemo(() => {
    if (isEcoMode) {
      return {
        background: '#000000',
        card: '#0a0a0a',
        text: '#ffffff',
        textSecondary: '#666666',
        primary: accentColor,
        border: '#1a1a1a',
      };
    }
    if (skin === 'cyberpunk') {
      return {
        background: '#0D0221',
        card: '#1A1A2E',
        text: '#00FF41',
        textSecondary: '#FF00A6',
        primary: '#00FF41',
        border: '#FF00A6',
      };
    }
    if (skin === 'retro') {
      return {
        background: '#C0C0C0',
        card: '#FFF',
        text: '#000',
        textSecondary: '#808080',
        primary: '#000080',
        border: '#808080',
      };
    }
    return {
      background: isDark ? '#121212' : '#f5f5f5',
      card: isDark ? '#1e1e1e' : '#ffffff',
      text: isDark ? '#ffffff' : '#333333',
      textSecondary: isDark ? '#a0a0a0' : '#666666',
      primary: accentColor,
      border: isDark ? '#333333' : '#dddddd',
    };
  }, [isDark, accentColor, skin, isEcoMode]);

  const borderRadius = radiusStyle === 'modern' ? 16 : 4;

  return (
    <ThemeContext.Provider value={{ 
      mode, accentColor, radiusStyle, skin, isBlueLightFilter, isEcoMode, isDark, 
      setTheme, setAccentColor, setRadiusStyle, setSkin, setBlueLightFilter, setEcoMode, colors, borderRadius 
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
