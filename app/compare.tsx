import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCompare } from '../context/CompareContext';
import { useTheme } from '../context/ThemeContext';
import { Image as ExpoImage } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function CompareScreen() {
  const { comparisonItems, clearComparison, removeFromCompare } = useCompare();
  const { colors } = useTheme();
  const router = useRouter();

  if (comparisonItems.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.empty}>
          <Ionicons name="git-compare-outline" size={80} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>No hay productos para comparar.</Text>
          <TouchableOpacity 
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.btnText}>Explorar Productos</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Comparativa Técnica</Text>
        <TouchableOpacity onPress={clearComparison}>
          <Text style={{ color: colors.primary, fontFamily: 'Poppins_700Bold' }}>Limpiar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal contentContainerStyle={styles.scrollContainer}>
        <View style={styles.comparisonTable}>
          {/* Photos */}
          <View style={styles.row}>
            <View style={styles.labelCol}><Text style={[styles.labelText, { color: colors.textSecondary }]}>Modelo</Text></View>
            {comparisonItems.map(item => (
              <View key={item.id} style={styles.dataCol}>
                <ExpoImage source={{ uri: item.image }} style={styles.image} />
                <Text style={[styles.itemName, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{item.name}</Text>
                <TouchableOpacity onPress={() => removeFromCompare(item.id)} style={styles.removeSmall}>
                  <Ionicons name="close-circle" size={20} color="#ff3b30" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Price */}
          <View style={[styles.row, { backgroundColor: colors.card }]}>
            <View style={styles.labelCol}><Text style={[styles.labelText, { color: colors.textSecondary }]}>Precio</Text></View>
            {comparisonItems.map(item => (
              <View key={item.id} style={styles.dataCol}>
                <Text style={[styles.priceText, { color: colors.primary }]}>${item.price.toLocaleString()}</Text>
              </View>
            ))}
          </View>

          {/* Description */}
          <View style={styles.row}>
            <View style={styles.labelCol}><Text style={[styles.labelText, { color: colors.textSecondary }]}>Detalles</Text></View>
            {comparisonItems.map(item => (
              <View key={item.id} style={styles.dataCol}>
                <Text style={[styles.descText, { color: colors.text }]}>{item.description}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  btn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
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
  scrollContainer: {
    paddingBottom: 40,
  },
  comparisonTable: {
    flexDirection: 'column',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150,150,150,0.1)',
  },
  labelCol: {
    width: 100,
    paddingLeft: 20,
    justifyContent: 'center',
  },
  labelText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  dataCol: {
    width: 250,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  image: {
    width: 150,
    height: 100,
    borderRadius: 12,
    marginBottom: 12,
  },
  itemName: {
    fontSize: 16,
    textAlign: 'center',
  },
  priceText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  descText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  removeSmall: {
    position: 'absolute',
    top: -10,
    right: 30,
  }
});
