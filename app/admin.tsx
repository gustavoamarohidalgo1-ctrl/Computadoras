import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';

const screenWidth = Dimensions.get('window').width;

export default function AdminScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { orders } = useCart();
  const { t } = useTranslation();

  // Mock data para ventas mensuales
  const barData = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
    datasets: [
      {
        data: [20, 45, 28, 80, 99, 43]
      }
    ]
  };

  // Datos del historial real convertidos para el pie chart simulando categorías
  const pieData = [
    {
      name: 'MacBooks',
      population: orders.length * 2,
      color: 'rgba(131, 167, 234, 1)',
      legendFontColor: colors.text,
      legendFontSize: 14
    },
    {
      name: 'Gaming',
      population: orders.length + 5,
      color: '#F00',
      legendFontColor: colors.text,
      legendFontSize: 14
    },
    {
      name: 'Oficina',
      population: orders.length + 2,
      color: '#00FF00',
      legendFontColor: colors.text,
      legendFontSize: 14
    }
  ];

  const exportCSV = async () => {
    if (orders.length === 0) {
      Alert.alert(t('notice'), t('admin_no_orders'));
      return;
    }

    let csvContent = 'ID,Fecha,Total,Articulos\n';
    orders.forEach(order => {
      const itemsStr = order.items.map(i => `${i.quantity}x ${i.name}`).join(' | ');
      csvContent += `${order.id},${new Date(order.date).toLocaleDateString()},${order.total},${itemsStr}\n`;
    });

    interface ExtendedFileSystem {
      documentDirectory: string;
      writeAsStringAsync: (uri: string, content: string) => Promise<void>;
    }
    const FS = FileSystem as unknown as ExtendedFileSystem;
    const fileUri = FS.documentDirectory + 'reporte_ventas.csv';
    
    try {
      await FS.writeAsStringAsync(fileUri, csvContent);
      
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: t('notice') });
      }
    } catch {
      Alert.alert(t('error'), t('admin_export_error'));
    }
  };

  const chartConfig = {
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    color: (opacity = 1) => `rgba(${isDark ? '255, 255, 255' : '0, 122, 255'}, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Dashboard Admin</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Ventas del Semestre (Simulado)</Text>
        <View style={[styles.chartContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <BarChart
            data={barData}
            width={screenWidth - 48}
            height={220}
            yAxisLabel="$"
            yAxisSuffix="k"
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Distribución por Categoría</Text>
        <View style={[styles.chartContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <PieChart
            data={pieData}
            width={screenWidth - 48}
            height={220}
            chartConfig={chartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            center={[10, 0]}
            absolute
          />
        </View>

        <TouchableOpacity style={styles.exportBtn} onPress={exportCSV}>
          <Ionicons name="download-outline" size={24} color="#fff" style={styles.exportIcon} />
          <Text style={styles.exportText}>Exportar Reporte CSV</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  chartContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    marginBottom: 32,
    paddingVertical: 16,
  },
  chart: {
    borderRadius: 16,
  },
  exportBtn: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 40,
  },
  exportIcon: {
    marginRight: 8,
  },
  exportText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
