import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart, Order } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { PieChart } from 'react-native-chart-kit';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const screenWidth = Dimensions.get('window').width;

export default function HistoryScreen() {
  const { orders } = useCart();
  const { t } = useTranslation();
  const { colors, borderRadius } = useTheme();
  const [showStats, setShowStats] = useState(false);

  // Calcula gastos por categoría (simulado basado en palabras clave del nombre)
  const statsData = useMemo(() => {
    let gaming = 0;
    let apple = 0;
    let work = 0;

    orders.forEach(o => {
      o.items.forEach(i => {
        const name = i.name.toLowerCase();
        if (name.includes('rog') || name.includes('gaming') || name.includes('custom')) gaming += (i.price * i.quantity);
        else if (name.includes('mac') || name.includes('apple')) apple += (i.price * i.quantity);
        else work += (i.price * i.quantity);
      });
    });

    return [
      { name: 'Gaming', population: gaming, color: '#ff3b30', legendFontColor: colors.text, legendFontSize: 12 },
      { name: 'Apple', population: apple, color: '#5856D6', legendFontColor: colors.text, legendFontSize: 12 },
      { name: 'Oficina', population: work, color: '#34C759', legendFontColor: colors.text, legendFontSize: 12 },
    ].filter(s => s.population > 0);
  }, [orders, colors.text]);

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

  const printReceipt = async (order: Order) => {
    const html = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-scale; padding: 40px; }
            h1 { color: #007AFF; text-align: center; }
            .details { margin-top: 30px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border-bottom: 1px solid #ddd; padding: 12px; text-align: left; }
            .total { font-size: 24px; font-weight: bold; text-align: right; margin-top: 30px; color: #1a1a1a; }
          </style>
        </head>
        <body>
          <h1>Factura de Compra</h1>
          <p><strong>Pedido #:</strong> ${order.id}</p>
          <p><strong>Fecha:</strong> ${new Date(order.date).toLocaleString()}</p>
          <div class="details">
            <table>
              <tr><th>Producto</th><th>Cant.</th><th>Precio</th></tr>
              ${order.items.map(item => `
                <tr><td>${item.name}</td><td>${item.quantity}</td><td>$${(item.price * item.quantity).toLocaleString()}</td></tr>
              `).join('')}
            </table>
          </div>
          <div class="total">Total Pagado: $${order.total.toLocaleString()}</div>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch {
      Alert.alert(t('error'), t('pdf_error'));
    }
  };

  if (orders.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={80} color="#ccc" />
          <Text style={[styles.emptyText, { color: colors.text }]}>{t('cart_empty')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Mis Finanzas</Text>
        <TouchableOpacity onPress={() => setShowStats(!showStats)}>
           <Ionicons name={showStats ? "list-outline" : "pie-chart-outline"} size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {showStats ? (
        <ScrollView contentContainerStyle={styles.statsScroll}>
           <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
              <Text style={[styles.spentLabel, { color: colors.textSecondary }]}>Inversión Total:</Text>
              <Text style={[styles.spentValue, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>${totalSpent.toLocaleString()}</Text>
              
              <PieChart
                data={statsData}
                width={screenWidth - 80}
                height={200}
                chartConfig={{ color: () => colors.primary }}
                accessor={"population"}
                backgroundColor={"transparent"}
                paddingLeft={"15"}
                absolute
              />
           </View>
           <Text style={[styles.historyLabel, { color: colors.text }]}>Toca el gráfico para ver detalles</Text>
        </ScrollView>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <View style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={[styles.orderId, { color: colors.text }]}>Pedido #{item.id.slice(-6)}</Text>
                  <Text style={styles.orderDate}>{new Date(item.date).toLocaleDateString()}</Text>
                </View>
                <TouchableOpacity onPress={() => printReceipt(item)} style={[styles.pdfBtn, { backgroundColor: colors.primary + '15' }]}>
                  <Ionicons name="document-text-outline" size={24} color={colors.primary} />
                </TouchableOpacity>
              </View>
              
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              {item.items.map((prod, index) => (
                <View key={`${prod.id}-${index}`} style={styles.productRow}>
                  <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
                    {prod.quantity}x {prod.name}
                  </Text>
                  <Text style={[styles.productPrice, { color: colors.text }]}>
                    ${(prod.price * prod.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.orderFooter}>
                <Text style={[styles.totalText, { color: colors.text }]}>Total pagado</Text>
                <Text style={[styles.totalAmount, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>${item.total.toLocaleString()}</Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  title: { fontSize: 20 },
  statsScroll: { padding: 20 },
  statsCard: { padding: 20, borderWidth: 1, alignItems: 'center' },
  spentLabel: { fontSize: 14, marginBottom: 4 },
  spentValue: { fontSize: 32, marginBottom: 20 },
  historyLabel: { textAlign: 'center', marginTop: 20, fontSize: 12, opacity: 0.6 },
  listContainer: { padding: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 18, marginTop: 16 },
  orderCard: { padding: 16, marginBottom: 16, borderWidth: 1 },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  orderId: { fontSize: 16, fontWeight: 'bold' },
  orderDate: { fontSize: 14, color: '#888' },
  pdfBtn: { padding: 8, borderRadius: 8 },
  divider: { height: 1, marginVertical: 12 },
  productRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  productName: { flex: 1, fontSize: 14, paddingRight: 16 },
  productPrice: { fontSize: 14, fontWeight: '600' },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  totalText: { fontSize: 16, fontWeight: 'bold' },
  totalAmount: { fontSize: 20 },
});
