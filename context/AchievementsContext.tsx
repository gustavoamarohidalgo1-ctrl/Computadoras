import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getAchievementsFromDB, saveAchievementToDB } from '../utils/database';
import { triggerHaptic } from '../utils/haptics';
import { schedulePushNotification } from '../utils/notifications';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const AVAILABLE_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_order', title: 'Pionero PC', description: 'Realizaste tu primera compra.', icon: 'trophy' },
  { id: 'explorer', title: 'Explorador Galáctico', description: 'Viste el modelo 3D de un producto.', icon: 'planet' },
  { id: 'critic', title: 'Gurú de Hardware', description: 'Dejaste tu primera reseña.', icon: 'star' },
  { id: 'saver', title: 'Cazador de Ofertas', description: 'Usaste un cupón de descuento.', icon: 'ticket' },
];

interface AchievementsContextType {
  unlockedIds: string[];
  unlockAchievement: (id: string) => Promise<void>;
  isUnlocked: (id: string) => boolean;
}

const AchievementsContext = createContext<AchievementsContextType | undefined>(undefined);

export function AchievementsProvider({ children }: { children: React.ReactNode }) {
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      const ids = await getAchievementsFromDB();
      setUnlockedIds(ids);
    };
    load();
  }, []);

  const unlockAchievement = useCallback(async (id: string) => {
    setUnlockedIds(prev => {
      if (prev.includes(id)) return prev;
      
      const achievement = AVAILABLE_ACHIEVEMENTS.find(a => a.id === id);
      if (achievement) {
        saveAchievementToDB(id);
        triggerHaptic('success');
        schedulePushNotification("¡Logro Desbloqueado!", `Has ganado la insignia: ${achievement.title}`);
        return [...prev, id];
      }
      return prev;
    });
  }, []);

  const isUnlocked = useCallback((id: string) => unlockedIds.includes(id), [unlockedIds]);

  return (
    <AchievementsContext.Provider value={{ unlockedIds, unlockAchievement, isUnlocked }}>
      {children}
    </AchievementsContext.Provider>
  );
}

export const useAchievements = () => {
  const context = useContext(AchievementsContext);
  if (!context) throw new Error('useAchievements must be used within AchievementsProvider');
  return context;
};
