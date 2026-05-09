import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function ShareCartScreen() {
  const { items } = useCart();
  const { colors, borderRadius } = useTheme();
  const router = useRouter();

  // Codificamos el carrito en un formato simple: id:qty,id:qty
  const cartData = items.map(i => `${i.id}:${i.quantity}`).join(',');
  const qrValue = `pccart://${cartData}`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Compartir Carrito</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.desc, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
          Muestra este código a un amigo para que pueda ver y comprar los mismos productos que tú.
        </Text>

        <View style={[styles.qrContainer, { backgroundColor: '#fff', borderRadius }]}>
          <QRCode
            value={qrValue}
            size={250}
            color="#000"
            backgroundColor="#fff"
          />
        </View>

        <Text style={[styles.cartInfo, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>
          {items.length} productos en este QR
        </Text>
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
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    padding: 32,
  },
  desc: {
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 40,
  },
  qrContainer: {
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  cartInfo: {
    marginTop: 32,
    fontSize: 18,
  }
});
