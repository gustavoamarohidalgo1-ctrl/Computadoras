import React, { useState } from 'react';
import { StyleSheet, Text, View, Button, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import { triggerHaptic } from '../utils/haptics';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();
  const { addItem, updateQuantity, clearCart } = useCart();

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginBottom: 20 }}>Necesitamos tu permiso para usar la cámara</Text>
        <Button onPress={requestPermission} title="Otorgar Permiso" />
      </View>
    );
  }

  const handleBarcodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    triggerHaptic('medium');

    // Detect Shared Cart QR: pccart://id:qty,id:qty
    if (data.startsWith('pccart://')) {
      const cartString = data.replace('pccart://', '');
      Alert.alert(
        "Carrito Compartido",
        "Se ha detectado un carrito compartido. ¿Deseas reemplazar tu carrito actual con estos productos?",
        [
          { text: "Cancelar", style: "cancel", onPress: () => setScanned(false) },
          { 
            text: "Cargar Carrito", 
            onPress: () => {
              clearCart();
              const items = cartString.split(',');
              items.forEach(item => {
                const [id, qty] = item.split(':');
                const product = products.find(p => p.id === id);
                if (product) {
                  addItem(product);
                  if (parseInt(qty) > 1) updateQuantity(id, parseInt(qty));
                }
              });
              triggerHaptic('success');
              router.push('/cart');
            }
          }
        ]
      );
      return;
    }

    // Normal Product QR
    const productExists = products.find(p => p.id === data);
    if (productExists) {
      router.push(`/product/${data}`);
    } else {
      Alert.alert(t('notice'), `${t('qr_not_found')} (QR: ${data})`);
      setTimeout(() => setScanned(false), 2000);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
      <CameraView 
        style={styles.camera} 
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.scanBox} />
          <Text style={styles.scanText}>Escanea un Producto o Carrito</Text>
        </View>
      </CameraView>
      {scanned && (
        <TouchableOpacity style={styles.rescanBtn} onPress={() => setScanned(false)}>
          <Text style={styles.rescanText}>Escanear de Nuevo</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  closeBtn: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanBox: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#007AFF',
    backgroundColor: 'transparent',
    marginBottom: 20,
  },
  scanText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rescanBtn: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
  },
  rescanText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
