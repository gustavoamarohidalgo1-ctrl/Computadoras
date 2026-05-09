import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Device from 'expo-device';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { triggerHaptic } from '../utils/haptics';

export default function DiagnosticScreen() {
  const { colors, borderRadius } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);

  useEffect(() => {
    const runDiagnostic = async () => {
      // Simulate hardware deep scan
      setTimeout(() => {
        setDeviceInfo({
          model: Device.modelName,
          os: Device.osName + ' ' + Device.osVersion,
          totalMem: Device.totalMemory ? (Device.totalMemory / (1024 * 1024 * 1024)).toFixed(2) + ' GB' : 'N/A',
          brand: Device.brand,
          year: Device.deviceYearClass,
        });
        setLoading(false);
        triggerHaptic('success');
      }, 2000);
    };
    runDiagnostic();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Nexus Diagnostic</Text>
        <View style={{ width: 28 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>Escaneando hardware del dispositivo...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
            <Ionicons name="phone-portrait-outline" size={48} color={colors.primary} />
            <Text style={[styles.modelName, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{deviceInfo.model}</Text>
            <Text style={[styles.brand, { color: colors.textSecondary }]}>{deviceInfo.brand.toUpperCase()}</Text>
          </View>

          <View style={styles.infoGrid}>
            <View style={[styles.infoItem, { backgroundColor: colors.card, borderRadius }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>SISTEMA</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{deviceInfo.os}</Text>
            </View>
            <View style={[styles.infoItem, { backgroundColor: colors.card, borderRadius }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>MEMORIA TOTAL</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{deviceInfo.totalMem}</Text>
            </View>
            <View style={[styles.infoItem, { backgroundColor: colors.card, borderRadius }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>CLASE DE AÑO</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{deviceInfo.year || 'Moderno'}</Text>
            </View>
          </View>

          <View style={[styles.recCard, { backgroundColor: colors.primary + '15', borderColor: colors.primary, borderRadius }]}>
            <Text style={[styles.recTitle, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>Recomendación Nexus:</Text>
            <Text style={[styles.recText, { color: colors.text }]}>
              Tu {deviceInfo.model} es un gran dispositivo, pero para tareas profesionales de diseño o gaming, te recomendamos nuestra MacBook Pro 16&quot; o la ASUS ROG Zephyrus.
            </Text>
            <TouchableOpacity 
              style={[styles.recBtn, { backgroundColor: colors.primary, borderRadius: borderRadius / 2 }]}
              onPress={() => router.push('/products')}
            >
              <Text style={styles.recBtnText}>Ver Catálogo Recomendado</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 20,
    textAlign: 'center',
  },
  scroll: {
    padding: 20,
  },
  card: {
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 20,
  },
  modelName: {
    fontSize: 22,
    marginTop: 16,
  },
  brand: {
    fontSize: 14,
    letterSpacing: 2,
    marginTop: 4,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  infoItem: {
    width: '48%',
    padding: 16,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  recCard: {
    padding: 24,
    borderWidth: 1,
  },
  recTitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  recText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 20,
  },
  recBtn: {
    padding: 14,
    alignItems: 'center',
  },
  recBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
