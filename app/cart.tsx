import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image as ExpoImage } from 'expo-image';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { triggerHaptic } from '../utils/haptics';
import { playSound } from '../utils/audio';
import { Swipeable } from 'react-native-gesture-handler';
import Animated, { FadeInRight, FadeOutLeft, Layout } from 'react-native-reanimated';

export default function CartScreen() {
  const { items, updateQuantity, removeItem, total } = useCart();
  const { colors } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  const handleCheckout = () => {
    if (items.length === 0) return;
    triggerHaptic('medium');
    router.push('/checkout');
  };

  const handleDelete = (id: string) => {
    removeItem(id);
    triggerHaptic('warning');
    playSound('delete');
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Ionicons name="cart-outline" size={80} color={colors.textSecondary} />
        <Text style={[styles.emptyText, { color: colors.text }]} accessibilityRole="header">{t('cart_empty')}</Text>
        <TouchableOpacity 
          style={[styles.browseBtn, { backgroundColor: colors.primary }]} 
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Explorar Productos"
        >
          <Text style={styles.browseBtnText}>Explorar Productos</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const renderRightActions = (id: string) => (
    <TouchableOpacity 
      style={styles.swipeDeleteBtn} 
      onPress={() => handleDelete(id)}
    >
      <Ionicons name="trash-outline" size={28} color="#fff" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{t('cart_go')}</Text>
        <TouchableOpacity onPress={() => router.push('/share-cart')} style={styles.shareCartBtn}>
          <Ionicons name="qr-code-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <Animated.View 
            entering={FadeInRight} 
            exiting={FadeOutLeft} 
            layout={Layout.springify()}
          >
            <Swipeable renderRightActions={() => renderRightActions(item.id)}>
              <View style={[styles.cartItem, { backgroundColor: colors.card }]} accessible={true}>
                <ExpoImage 
                  source={{ uri: item.image }} 
                  style={styles.itemImage} 
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  accessibilityIgnoresInvertColors
                />
                <View style={styles.itemDetails}>
                  <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
                  <Text style={[styles.itemPrice, { color: colors.primary }]}>${item.price.toLocaleString()}</Text>
                  
                  <View style={styles.quantityContainer}>
                    <TouchableOpacity 
                      onPress={() => {
                        updateQuantity(item.id, item.quantity - 1);
                        triggerHaptic('light');
                      }} 
                      style={[styles.qtyBtn, { backgroundColor: colors.background }]}
                      accessibilityRole="button"
                      accessibilityLabel="Disminuir cantidad"
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="remove" size={20} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.qtyText, { color: colors.text }]} accessibilityLabel={`Cantidad actual: ${item.quantity}`}>
                      {item.quantity}
                    </Text>
                    <TouchableOpacity 
                      onPress={() => {
                        updateQuantity(item.id, item.quantity + 1);
                        triggerHaptic('light');
                      }} 
                      style={[styles.qtyBtn, { backgroundColor: colors.background }]}
                      accessibilityRole="button"
                      accessibilityLabel="Aumentar cantidad"
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="add" size={20} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>
                <TouchableOpacity 
                  onPress={() => handleDelete(item.id)} 
                  style={styles.deleteBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Eliminar producto"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="trash-outline" size={24} color="#ff3b30" />
                </TouchableOpacity>
              </View>
            </Swipeable>
          </Animated.View>
        )}
      />

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View style={styles.totalContainer}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>{t('cart_total')}</Text>
          <Text style={[styles.totalValue, { color: colors.text }]} accessibilityLabel={`Total: $${total.toLocaleString()}`}>
            ${total.toLocaleString()}
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.checkoutBtn, { backgroundColor: colors.primary }]} 
          onPress={handleCheckout}
          accessibilityRole="button"
          accessibilityLabel="Proceder al pago"
        >
          <Text style={styles.checkoutText}>{t('checkout')}</Text>
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  shareCartBtn: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 20,
    marginTop: 16,
    marginBottom: 24,
  },
  browseBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
  },
  cartItem: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  swipeDeleteBtn: {
    backgroundColor: '#ff3b30',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '90%', 
    borderRadius: 12,
    marginBottom: 12,
    marginLeft: 8,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    padding: 4,
    borderRadius: 4,
  },
  qtyText: {
    fontSize: 16,
    marginHorizontal: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    padding: 8,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  checkoutBtn: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  checkoutText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
