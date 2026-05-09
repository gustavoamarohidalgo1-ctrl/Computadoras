import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { schedulePushNotification } from '../utils/notifications';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { cardSchema } from '../utils/validation';
import { triggerHaptic } from '../utils/haptics';
import { playSound } from '../utils/audio';
import LottieView from 'lottie-react-native';
import ConfettiCannon from 'react-native-confetti-cannon';

export default function CheckoutScreen() {
  const { total, subtotal, discount, applyCoupon, checkout } = useCart();
  const { colors, borderRadius } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const confettiRef = useRef<any>(null);
  
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: '',
  });
  const [couponCode, setCouponCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleApplyCoupon = () => {
    const result = applyCoupon(couponCode);
    if (result.success) {
      triggerHaptic('success');
      Alert.alert(t('success'), result.message);
    } else {
      triggerHaptic('error');
      Alert.alert(t('error'), result.message);
    }
  };

  const validate = () => {
    const cleanCard = formData.cardNumber.replace(/\s/g, '');
    const result = cardSchema.safeParse({ ...formData, cardNumber: cleanCard });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) fieldErrors[issue.path[0].toString()] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handlePay = async () => {
    if (!validate()) {
      triggerHaptic('error');
      return;
    }

    setIsProcessing(true);
    triggerHaptic('medium');
    
    setTimeout(async () => {
      try {
        await checkout();
        triggerHaptic('success');
        playSound('success');
        await schedulePushNotification(t('success'), t('checkout_success'));
        setIsProcessing(false);
        setShowSuccess(true);
        setTimeout(() => confettiRef.current?.start(), 500);
      } catch {
        setIsProcessing(false);
        Alert.alert(t('error'), t('checkout_error'));
      }
    }, 2000);
  };

  const handleNfcPay = () => {
    setIsProcessing(true);
    triggerHaptic('heavy');
    Alert.alert("Simulación NFC", "Mantén tu tarjeta (o celular) cerca del dispositivo...");
    
    setTimeout(async () => {
      try {
        await checkout();
        triggerHaptic('success');
        playSound('success');
        await schedulePushNotification(t('success'), "Pago por NFC realizado con éxito.");
        setIsProcessing(false);
        setShowSuccess(true);
      } catch {
        setIsProcessing(false);
        Alert.alert(t('error'), t('checkout_error'));
      }
    }, 3000);
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const finishCheckout = () => {
    setShowSuccess(false);
    router.replace('/history');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Checkout Seguro</Text>
          <Ionicons name="lock-closed" size={24} color="#34C759" />
        </View>

        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
          <View style={styles.summaryRow}>
             <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Subtotal:</Text>
             <Text style={[styles.summaryValue, { color: colors.text }]}>${subtotal.toLocaleString()}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryRow}>
               <Text style={[styles.summaryLabel, { color: '#34C759' }]}>Descuento ({discount * 100}%):</Text>
               <Text style={[styles.summaryValue, { color: '#34C759' }]}>-${(subtotal * discount).toLocaleString()}</Text>
            </View>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
             <Text style={[styles.summaryTitle, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>Total a Pagar:</Text>
             <Text style={[styles.totalValue, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>${total.toLocaleString()}</Text>
          </View>
        </View>

        <View style={[styles.couponBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
           <TextInput
             style={[styles.couponInput, { color: colors.text, borderBottomColor: colors.border }]}
             placeholder="Código de Cupón (ej: PCMASTER)"
             placeholderTextColor={colors.textSecondary}
             value={couponCode}
             onChangeText={setCouponCode}
             autoCapitalize="characters"
           />
           <TouchableOpacity style={[styles.applyBtn, { backgroundColor: colors.primary }]} onPress={handleApplyCoupon}>
              <Text style={styles.applyBtnText}>Aplicar</Text>
           </TouchableOpacity>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
          <Text style={[styles.label, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Nombre en la tarjeta</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, borderColor: errors.name ? '#ff3b30' : colors.border, color: colors.text, fontFamily: 'Poppins_400Regular', borderRadius: borderRadius / 2 }]}
            placeholder="Ej. Gustavo"
            placeholderTextColor={colors.textSecondary}
            value={formData.name}
            onChangeText={(v) => updateField('name', v)}
            editable={!isProcessing}
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

          <Text style={[styles.label, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Número de Tarjeta</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, borderColor: errors.cardNumber ? '#ff3b30' : colors.border, color: colors.text, fontFamily: 'Poppins_400Regular', borderRadius: borderRadius / 2 }]}
            placeholder="0000 0000 0000 0000"
            placeholderTextColor={colors.textSecondary}
            keyboardType="number-pad"
            maxLength={16}
            value={formData.cardNumber}
            onChangeText={(v) => updateField('cardNumber', v)}
            editable={!isProcessing}
          />
          {errors.cardNumber && <Text style={styles.errorText}>{errors.cardNumber}</Text>}

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Text style={[styles.label, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Fecha (MM/AA)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: errors.expiry ? '#ff3b30' : colors.border, color: colors.text, fontFamily: 'Poppins_400Regular', borderRadius: borderRadius / 2 }]}
                placeholder="MM/AA"
                placeholderTextColor={colors.textSecondary}
                maxLength={5}
                value={formData.expiry}
                onChangeText={(v) => updateField('expiry', v)}
                editable={!isProcessing}
              />
              {errors.expiry && <Text style={styles.errorText}>{errors.expiry}</Text>}
            </View>
            <View style={styles.flex1}>
              <Text style={[styles.label, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>CVV</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.background, borderColor: errors.cvv ? '#ff3b30' : colors.border, color: colors.text, fontFamily: 'Poppins_400Regular', borderRadius: borderRadius / 2 }]}
                placeholder="123"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
                value={formData.cvv}
                onChangeText={(v) => updateField('cvv', v)}
                editable={!isProcessing}
              />
              {errors.cvv && <Text style={styles.errorText}>{errors.cvv}</Text>}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={[styles.nfcBtn, { borderColor: colors.primary, borderRadius, marginBottom: 12 }]} 
          onPress={handleNfcPay}
          disabled={isProcessing}
        >
          <Ionicons name="radio-outline" size={20} color={colors.primary} />
          <Text style={[styles.nfcBtnText, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>Simular Pago NFC</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.payBtn, { backgroundColor: colors.primary, borderRadius }, isProcessing && styles.payBtnDisabled]} 
          onPress={handlePay}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.payBtnText, { fontFamily: 'Poppins_700Bold' }]}>Pagar ${total.toLocaleString()}</Text>
          )}
        </TouchableOpacity>
      </View>

      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderRadius: borderRadius * 1.5 }]}>
            <LottieView
              source={{ uri: 'https://lottie.host/801e0a2d-13a8-4e11-a836-3914a8497e2b/pB5Qy4kE8z.json' }}
              autoPlay
              loop={false}
              style={styles.lottie}
            />
            <Text style={[styles.successText, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{t('checkout_success')}</Text>
            <TouchableOpacity 
              style={[styles.finishBtn, { backgroundColor: colors.primary, borderRadius }]} 
              onPress={finishCheckout}
            >
              <Text style={[styles.finishBtnText, { fontFamily: 'Poppins_700Bold' }]}>{t('cart_go')}</Text>
            </TouchableOpacity>
          </View>
          <ConfettiCannon 
            count={200} 
            origin={{ x: -10, y: 0 }} 
            autoStart={false} 
            ref={confettiRef}
            fadeOut={true}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    marginRight: 8,
  },
  summaryCard: {
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: 12,
  },
  summaryTitle: {
    fontSize: 16,
  },
  totalValue: {
    fontSize: 28,
  },
  couponBox: {
    flexDirection: 'row',
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
    alignItems: 'center',
  },
  couponInput: {
    flex: 1,
    fontSize: 14,
    borderBottomWidth: 1,
    marginRight: 16,
    paddingVertical: 8,
  },
  applyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  form: {
    padding: 20,
    borderWidth: 1,
    marginBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    padding: 14,
    fontSize: 16,
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'Poppins_400Regular',
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  flex1: {
    flex: 1,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  payBtn: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  nfcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderWidth: 1,
    gap: 8,
  },
  nfcBtnText: {
    fontSize: 16,
  },
  payBtnDisabled: {
    opacity: 0.6,
  },
  payBtnText: {
    color: '#fff',
    fontSize: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    padding: 32,
    alignItems: 'center',
  },
  lottie: {
    width: 200,
    height: 200,
  },
  successText: {
    fontSize: 18,
    textAlign: 'center',
    marginVertical: 24,
  },
  finishBtn: {
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  finishBtnText: {
    color: '#fff',
    fontSize: 16,
  },
});
