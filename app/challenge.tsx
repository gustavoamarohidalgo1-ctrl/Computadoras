import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotiText } from 'moti';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { triggerHaptic } from '../utils/haptics';

const CHALLENGE_ITEMS = [
  { id: '1', name: 'CPU Intel i9', type: 'cpu' as const },
  { id: '2', name: 'GPU RTX 4090', type: 'gpu' as const },
  { id: '3', name: 'Gabinete Gamer', type: 'case' as const },
  { id: '4', name: 'CPU Ryzen 5', type: 'cpu' as const },
  { id: '5', name: 'GPU GT 710', type: 'gpu' as const },
];

export default function PCChallengeScreen() {
  const { colors, borderRadius } = useTheme();
  const { addCoins } = useAuth();
  const router = useRouter();
  
  const [timeLeft, setTimeLeft] = useState(20);
  const [selected, setSelected] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    if (timeLeft === 0) {
      setIsPlaying(false);
      Alert.alert("¡Tiempo agotado!", "No lograste armar la PC a tiempo.");
      router.back();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isPlaying, router]);

  const toggleItem = (id: string) => {
    if (!isPlaying) return;
    triggerHaptic('light');
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const checkWin = async () => {
    const hasCpu = CHALLENGE_ITEMS.some(i => selected.includes(i.id) && i.type === 'cpu');
    const hasGpu = CHALLENGE_ITEMS.some(i => selected.includes(i.id) && i.type === 'gpu');
    const hasCase = CHALLENGE_ITEMS.some(i => selected.includes(i.id) && i.type === 'case');

    if (hasCpu && hasGpu && hasCase && selected.length === 3) {
      setIsPlaying(false);
      triggerHaptic('success');
      await addCoins(100);
      Alert.alert("¡GANASTE!", "Has armado la PC en tiempo récord. ¡Ganaste 100 PC Coins!");
      router.back();
    } else {
      triggerHaptic('error');
      Alert.alert("Configuración incorrecta", "Debes elegir exactamente 1 CPU, 1 GPU y 1 Gabinete.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>PC Challenge</Text>
        <MotiText 
          style={[styles.timer, { color: (timeLeft < 5 ? '#ff3b30' : colors.text) as any }]}
        >
          {timeLeft}s
        </MotiText>
      </View>

      <Text style={[styles.desc, { color: colors.textSecondary }]}>
        ¡Elige 3 piezas compatibles (CPU + GPU + Gabinete) rápido!
      </Text>

      <View style={styles.grid}>
        {CHALLENGE_ITEMS.map(item => (
          <TouchableOpacity 
            key={item.id}
            onPress={() => toggleItem(item.id)}
            style={[
              styles.item, 
              { backgroundColor: colors.card, borderRadius },
              selected.includes(item.id) && { borderColor: colors.primary, borderWidth: 2 }
            ]}
          >
            <Ionicons 
              name={(item.type === 'cpu' ? 'cpu' : item.type === 'gpu' ? 'videocam' : 'square') as any} 
              size={32} 
              color={colors.primary} 
            />
            <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity 
        style={[styles.btn, { backgroundColor: colors.primary, borderRadius }]} 
        onPress={checkWin}
      >
        <Text style={styles.btnText}>¡TERMINAR!</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
  },
  timer: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  desc: {
    fontSize: 16,
    marginBottom: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  item: {
    width: '45%',
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  itemName: {
    marginTop: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  btn: {
    marginTop: 'auto',
    padding: 20,
    alignItems: 'center',
    marginBottom: 40,
  },
  btnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});
