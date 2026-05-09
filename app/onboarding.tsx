import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PagerView from 'react-native-pager-view';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { LiquidBackground } from '../components/LiquidBackground';

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useAuth();
  const { colors } = useTheme();

  const handleFinish = async () => {
    await completeOnboarding();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LiquidBackground />
      <PagerView style={styles.pagerView} initialPage={0}>
        <View style={styles.page} key="1">
          <Ionicons name="laptop-outline" size={120} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Catálogo Premium</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Encuentra las mejores computadoras con descripciones detalladas y precios competitivos.
          </Text>
        </View>
        <View style={styles.page} key="2">
          <Ionicons name="finger-print-outline" size={120} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Ultra Seguro</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Inicia sesión rápidamente usando tus datos biométricos y paga con nuestra pasarela segura.
          </Text>
        </View>
        <View style={styles.page} key="3">
          <Ionicons name="rocket-outline" size={120} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Todo Listo</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Disfruta de la mejor experiencia nativa en la palma de tu mano.
          </Text>
          <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={handleFinish}>
            <Text style={styles.btnText}>¡Comenzar!</Text>
          </TouchableOpacity>
        </View>
      </PagerView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pagerView: {
    flex: 1,
  },
  page: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  btn: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 30,
    marginTop: 20,
  },
  btnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
