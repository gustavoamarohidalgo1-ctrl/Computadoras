import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

const screenWidth = Dimensions.get('window').width;

export default function BenchmarkScreen() {
  const { colors, borderRadius, isDark } = useTheme();
  const { name } = useLocalSearchParams();
  const router = useRouter();

  const data = {
    labels: ['Cyberpunk', 'Valorant', 'Minecraft', 'Elden Ring'],
    datasets: [
      {
        data: [65, 340, 420, 95],
      }
    ]
  };

  const chartConfig = {
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    color: (opacity = 1) => `rgba(${isDark ? '0, 255, 65' : '0, 122, 255'}, ${opacity})`,
    labelColor: () => colors.text,
    strokeWidth: 2,
    barPercentage: 0.7,
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Gaming Benchmark</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
           <Text style={[styles.modelName, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>{name || 'PC Custom Build'}</Text>
           <Text style={[styles.infoText, { color: colors.textSecondary }]}>Estimación de FPS en resolución 1440p (Ultra)</Text>
        </View>

        <Text style={[styles.chartTitle, { color: colors.text }]}>Rendimiento en Juegos</Text>
        <View style={[styles.chartBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
          <BarChart
            data={data}
            width={screenWidth - 60}
            height={250}
            yAxisLabel=""
            yAxisSuffix=" FPS"
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            fromZero
          />
        </View>

        <View style={[styles.alertCard, { backgroundColor: colors.primary + '15', borderRadius }]}>
           <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
           <Text style={[styles.alertText, { color: colors.text }]}>
             Estos valores son estimaciones basadas en la arquitectura del hardware. El rendimiento real puede variar según los drivers y la temperatura.
           </Text>
        </View>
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
  infoCard: {
    padding: 24,
    borderWidth: 1,
    marginBottom: 32,
  },
  modelName: {
    fontSize: 20,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    marginLeft: 4,
  },
  chartBox: {
    padding: 10,
    borderWidth: 1,
    marginBottom: 32,
    alignItems: 'center',
  },
  alertCard: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    alignItems: 'center',
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  }
});
