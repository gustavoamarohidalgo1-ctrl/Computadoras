import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image as ExpoImage } from 'expo-image';

const NEWS_DATA = [
  {
    id: '1',
    title: 'NVIDIA RTX 5090: Rumores sobre el lanzamiento',
    summary: 'La próxima generación de GPUs promete un salto del 50% en rendimiento.',
    image: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400',
    date: 'Hace 2 horas'
  },
  {
    id: '2',
    title: 'Intel Core Ultra: El futuro de la IA en PCs',
    summary: 'Los nuevos procesadores incluyen unidades de procesamiento neural dedicadas.',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400',
    date: 'Hace 5 horas'
  },
  {
    id: '3',
    title: 'Apple M4 Max: Superando todos los benchmarks',
    summary: 'Las pruebas iniciales muestran un rendimiento bruto sin precedentes.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    date: 'Ayer'
  }
];

export default function NewsScreen() {
  const { colors, borderRadius } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Tech Feed</Text>
        <View style={{ width: 28 }} />
      </View>

      <FlatList
        data={NEWS_DATA}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
            <ExpoImage source={{ uri: item.image }} style={styles.image} />
            <View style={styles.info}>
              <Text style={[styles.cardTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{item.title}</Text>
              <Text style={[styles.date, { color: colors.textSecondary }]}>{item.date}</Text>
              <Text style={[styles.summary, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>{item.summary}</Text>
            </View>
          </View>
        )}
      />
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
  list: {
    padding: 20,
  },
  card: {
    marginBottom: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 150,
  },
  info: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    marginBottom: 8,
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
  }
});
