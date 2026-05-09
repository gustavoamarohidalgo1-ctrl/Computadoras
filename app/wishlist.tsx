import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import { products } from '../data/products';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';

export default function WishlistScreen() {
  const { favoriteIds, toggleFavorite } = useWishlist();
  const { colors } = useTheme();
  const router = useRouter();

  const favoriteProducts = products.filter(p => favoriteIds.includes(p.id));

  if (favoriteProducts.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.empty}>
          <Ionicons name="heart-dislike-outline" size={80} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>Tu lista de deseos está vacía.</Text>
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
      <FlashList
        {...({
          data: favoriteProducts,
          estimatedItemSize: 100,
          contentContainerStyle: { padding: 16 },
          keyExtractor: (item: any) => item.id,
          renderItem: ({ item }: any) => (
            <TouchableOpacity 
              onPress={() => router.push(`/product/${item.id}`)}
              style={[styles.item, { backgroundColor: colors.card }]}
            >
              <ExpoImage source={{ uri: item.image }} style={styles.image} />
              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{item.name}</Text>
                <Text style={[styles.price, { color: colors.primary }]}>${item.price.toLocaleString()}</Text>
              </View>
              <TouchableOpacity onPress={() => toggleFavorite(item.id)} style={styles.removeBtn}>
                <Ionicons name="trash-outline" size={24} color="#ff3b30" />
              </TouchableOpacity>
            </TouchableOpacity>
          )
        } as any)}
      />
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
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  removeBtn: {
    padding: 8,
  },
});
