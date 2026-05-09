import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useAchievements } from '../context/AchievementsContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { triggerHaptic } from '../utils/haptics';

const COMPONENTS = {
  cpu: [
    { id: 'c1', name: 'Intel Core i9-14900K', price: 589, watts: 125 },
    { id: 'c2', name: 'AMD Ryzen 9 7950X', price: 549, watts: 170 },
    { id: 'c3', name: 'Intel Core i7-14700K', price: 409, watts: 125 },
  ],
  gpu: [
    { id: 'g1', name: 'NVIDIA RTX 4090', price: 1599, watts: 450 },
    { id: 'g2', name: 'NVIDIA RTX 4080 Super', price: 999, watts: 320 },
    { id: 'g3', name: 'AMD Radeon RX 7900 XTX', price: 949, watts: 355 },
  ],
  ram: [
    { id: 'r1', name: '32GB DDR5 6000MHz', price: 120, watts: 15 },
    { id: 'r2', name: '64GB DDR5 6000MHz', price: 210, watts: 25 },
    { id: 'r3', name: '16GB DDR5 5200MHz', price: 75, watts: 10 },
  ],
  storage: [
    { id: 's1', name: '2TB NVMe Gen4 SSD', price: 160, watts: 10 },
    { id: 's2', name: '1TB NVMe Gen4 SSD', price: 90, watts: 7 },
    { id: 's3', name: '4TB NVMe Gen4 SSD', price: 320, watts: 15 },
  ]
};

export default function PCBuilderScreen() {
  const { colors, borderRadius } = useTheme();
  const { addItem } = useCart();
  const { unlockAchievement } = useAchievements();
  const router = useRouter();

  const [selection, setSelection] = useState<Record<string, any>>({
    cpu: null,
    gpu: null,
    ram: null,
    storage: null,
  });

  const total = useMemo(() => {
    return Object.values(selection).reduce((sum, item) => sum + (item?.price || 0), 0);
  }, [selection]);

  const totalWatts = useMemo(() => {
    return Object.values(selection).reduce((sum, item) => sum + (item?.watts || 0), 0) + 50; // +50 for fans/mobo
  }, [selection]);

  const isComplete = Object.values(selection).every(v => v !== null);
  const isPowerCritical = totalWatts > 600;

  const selectComponent = (category: string, item: any) => {
    triggerHaptic('light');
    setSelection(prev => ({ ...prev, [category]: item }));
  };

  const handleAddToCart = () => {
    if (!isComplete) return;
    
    const customPC = {
      id: `custom-${Date.now()}`,
      name: `Custom PC (${selection.cpu.name.split(' ')[0]} + ${selection.gpu.name.split(' ')[1]})`,
      price: total,
      image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&h=400',
      description: `PC Armada: ${selection.cpu.name}, ${selection.gpu.name}, ${selection.ram.name}, ${selection.storage.name}. Consumo: ${totalWatts}W.`
    };

    addItem(customPC);
    unlockAchievement('first_order');
    triggerHaptic('success');
    Alert.alert("¡PC Configurada!", "Se ha añadido tu configuración personalizada al carrito.");
    router.push('/cart');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>PC Builder Pro 2.0</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={[styles.powerMeter, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
         <View style={styles.meterInfo}>
            <Text style={[styles.meterLabel, { color: colors.textSecondary }]}>Carga de Energía Est.:</Text>
            <Text style={[styles.meterValue, { color: isPowerCritical ? '#ff3b30' : '#34C759', fontFamily: 'Poppins_700Bold' }]}>{totalWatts}W</Text>
         </View>
         <View style={[styles.progressBg, { backgroundColor: colors.background }]}>
            <View style={[styles.progressFill, { width: `${Math.min((totalWatts/850)*100, 100)}%`, backgroundColor: isPowerCritical ? '#ff3b30' : '#34C759' }]} />
         </View>
         {isPowerCritical && (
           <Text style={styles.powerWarning}>⚠️ Necesitas una fuente de 750W o superior.</Text>
         )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {Object.entries(COMPONENTS).map(([category, items]) => (
          <View key={category} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{category.toUpperCase()}</Text>
            {items.map(item => (
              <TouchableOpacity 
                key={item.id}
                onPress={() => selectComponent(category, item)}
                style={[
                  styles.option, 
                  { backgroundColor: colors.card, borderColor: colors.border, borderRadius },
                  selection[category]?.id === item.id && { borderColor: colors.primary, borderWidth: 2 }
                ]}
              >
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionName, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>{item.name}</Text>
                  <View style={styles.row}>
                    <Text style={[styles.optionPrice, { color: colors.primary }]}>+${item.price}</Text>
                    <Text style={[styles.optionWatts, { color: colors.textSecondary }]}> | {item.watts}W</Text>
                  </View>
                </View>
                {selection[category]?.id === item.id && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total Estimado:</Text>
          <Text style={[styles.totalValue, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>${total.toLocaleString()}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius }, !isComplete && styles.disabled]} 
          onPress={handleAddToCart}
          disabled={!isComplete}
        >
          <Text style={styles.addBtnText}>Añadir al Carrito</Text>
        </TouchableOpacity>
      </View>

      {isComplete && (
        <TouchableOpacity 
          style={[styles.overclockBtn, { backgroundColor: '#FF9500', borderRadius }]} 
          onPress={() => router.push({ pathname: '/overclock' })}
        >
          <Ionicons name="speedometer-outline" size={20} color="#fff" />
          <Text style={styles.overclockText}>Overclocking Pro</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
  },
  powerMeter: {
    padding: 20,
    borderBottomWidth: 1,
  },
  meterInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  meterLabel: {
    fontSize: 12,
  },
  meterValue: {
    fontSize: 14,
  },
  progressBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  powerWarning: {
    color: '#ff3b30',
    fontSize: 10,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  scroll: {
    padding: 20,
    paddingBottom: 150,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 12,
    letterSpacing: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionPrice: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  optionWatts: {
    fontSize: 10,
    marginTop: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 12,
  },
  totalValue: {
    fontSize: 22,
  },
  addBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  overclockBtn: {
    position: 'absolute',
    bottom: 110,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  overclockText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  disabled: {
    opacity: 0.5,
  }
});
