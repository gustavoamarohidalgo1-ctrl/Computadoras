import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { triggerHaptic } from '../utils/haptics';

export default function OverclockScreen() {
  const { colors, borderRadius } = useTheme();
  const router = useRouter();
  
  const [freq, setFreq] = useState(3.5); // GHz
  const [voltage, setVoltage] = useState(1.1); // V
  const [temp, setTemp] = useState(40); // C
  const [stability, setStability] = useState(100); // %

  useEffect(() => {
    // Logic: higher voltage/freq = higher temp
    const newTemp = 40 + (freq - 3.5) * 40 + (voltage - 1.1) * 60;
    setTemp(Math.round(newTemp));
    
    // Logic: higher freq without enough voltage = low stability
    // higher voltage always hurts stability at some point (heat)
    let newStability = 100 - (freq - 3.5) * 20 + (voltage - 1.1) * 10;
    if (newTemp > 90) newStability -= (newTemp - 90) * 2;
    setStability(Math.max(0, Math.min(100, Math.round(newStability))));

    if (newTemp > 100) {
      triggerHaptic('heavy');
      Alert.alert("🚨 SISTEMA CRÍTICO", "Temperatura excesiva detectada. El sistema se ha reiniciado por seguridad.");
      router.back();
    }
  }, [freq, voltage, router]);

  const estimatedFpsGain = Math.max(0, Math.round((freq - 3.5) * 15));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Overclocking Sim</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.gaugeContainer, { backgroundColor: colors.card, borderRadius }]}>
           <View style={styles.gaugeItem}>
              <Text style={[styles.gaugeLabel, { color: colors.textSecondary }]}>TEMPERATURA</Text>
              <Text style={[styles.gaugeValue, { color: temp > 85 ? '#ff3b30' : '#34C759' }]}>{temp}°C</Text>
           </View>
           <View style={styles.gaugeItem}>
              <Text style={[styles.gaugeLabel, { color: colors.textSecondary }]}>ESTABILIDAD</Text>
              <Text style={[styles.gaugeValue, { color: stability < 70 ? '#ff9500' : '#34C759' }]}>{stability}%</Text>
           </View>
        </View>

        <View style={styles.controlSection}>
          <Text style={[styles.controlTitle, { color: colors.text }]}>Frecuencia de CPU: {freq.toFixed(2)} GHz</Text>
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={3.5}
            maximumValue={5.5}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.border}
            value={freq}
            onValueChange={(v) => { setFreq(v); triggerHaptic('light'); }}
          />

          <Text style={[styles.controlTitle, { color: colors.text, marginTop: 24 }]}>Voltaje de Núcleo: {voltage.toFixed(2)}V</Text>
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={1.1}
            maximumValue={1.5}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.border}
            value={voltage}
            onValueChange={(v) => { setVoltage(v); triggerHaptic('light'); }}
          />
        </View>

        <View style={[styles.resultCard, { backgroundColor: colors.primary + '20', borderRadius }]}>
           <Text style={[styles.resultTitle, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>Incremento de Rendimiento:</Text>
           <Text style={[styles.resultValue, { color: colors.text }]}>+{estimatedFpsGain} FPS estimados en Gaming</Text>
           <Text style={{ fontSize: 10, color: colors.textSecondary, marginTop: 8 }}>
             * El overclocking puede anular la garantía simulada de tus componentes.
           </Text>
        </View>

        <TouchableOpacity 
          style={[styles.applyBtn, { backgroundColor: colors.primary, borderRadius }]}
          onPress={() => {
            triggerHaptic('success');
            Alert.alert("¡Configuración Guardada!", "Tu PC ahora corre a máxima potencia.");
            router.back();
          }}
        >
          <Text style={styles.applyBtnText}>APLICAR PERFIL</Text>
        </TouchableOpacity>
      </ScrollView>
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
  scroll: {
    padding: 20,
  },
  gaugeContainer: {
    flexDirection: 'row',
    padding: 24,
    marginBottom: 32,
    justifyContent: 'space-around',
  },
  gaugeItem: {
    alignItems: 'center',
  },
  gaugeLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  gaugeValue: {
    fontSize: 28,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  controlSection: {
    marginBottom: 40,
  },
  controlTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  resultCard: {
    padding: 24,
    alignItems: 'center',
    marginBottom: 32,
  },
  resultTitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  applyBtn: {
    padding: 20,
    alignItems: 'center',
    marginBottom: 40,
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
