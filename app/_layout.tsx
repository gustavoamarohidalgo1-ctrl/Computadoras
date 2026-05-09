import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, AppState, AppStateStatus } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as Network from 'expo-network';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as QuickActions from 'expo-quick-actions';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { WishlistProvider } from '../context/WishlistContext';
import { CompareProvider } from '../context/CompareContext';
import { CommunityProvider } from '../context/CommunityContext';
import { AchievementsProvider } from '../context/AchievementsContext';
import { requestPermissionsAsync } from '../utils/notifications';
import { triggerHaptic } from '../utils/haptics';
import { useAbandonedCart } from '../hooks/useAbandonedCart';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Poppins_400Regular, Poppins_700Bold } from '@expo-google-fonts/poppins';
import PerformanceMonitor from '../components/PerformanceMonitor';
import '../i18n';

SplashScreen.preventAutoHideAsync();

function SecurityLayer({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [isLocked, setIsLocked] = useState(false);

  const lockApp = useCallback(async () => {
    if (!user) return;
    setIsLocked(true);
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Desbloquea VentaDeComputadoras',
      fallbackLabel: 'Usar contraseña',
    });
    if (result.success) {
      setIsLocked(false);
      triggerHaptic('success');
    }
  }, [user]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background') {
        setIsLocked(true);
      }
      if (nextAppState === 'active' && user) {
        lockApp();
      }
    });

    return () => subscription.remove();
  }, [user, lockApp]);

  if (isLocked && user) {
    return (
      <View style={styles.lockedContainer}>
        <Text style={styles.lockedText}>App Bloqueada por Seguridad</Text>
      </View>
    );
  }

  return <>{children}</>;
}

function GlobalUIEffects({ children }: { children: React.ReactNode }) {
  const { isBlueLightFilter } = useTheme();
  useAbandonedCart();

  return (
    <View style={{ flex: 1 }}>
      <PerformanceMonitor />
      {children}
      {isBlueLightFilter && <View style={styles.blueLightFilter} pointerEvents="none" />}
    </View>
  );
}

export default function RootLayout() {
  const [isConnected, setIsConnected] = useState<boolean | null>(true);
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_700Bold,
  });

  useEffect(() => {
    requestPermissionsAsync();
    
    QuickActions.setItems([
      {
        title: "Escanear QR",
        icon: "symbol:qrcode.viewfinder",
        id: "scanner",
      },
      {
        title: "Mi Carrito",
        icon: "symbol:cart",
        id: "cart",
      },
    ]);

    const subscription = QuickActions.addListener((action) => {
      if (action.id === "scanner") router.push("/scanner");
      if (action.id === "cart") router.push("/cart");
    });

    const checkNetwork = async () => {
      const networkState = await Network.getNetworkStateAsync();
      setIsConnected(networkState.isConnected ?? null);
    };

    checkNetwork();
    const interval = setInterval(checkNetwork, 5000);
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [router]);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <WishlistProvider>
            <CompareProvider>
              <CommunityProvider>
                <AchievementsProvider>
                  <CartProvider>
                    <GlobalUIEffects>
                      <SecurityLayer>
                        {!isConnected && (
                          <View style={styles.offlineBanner}>
                            <Text style={styles.offlineText}>Sin conexión a internet</Text>
                          </View>
                        )}
                        <Stack
                          screenOptions={{
                            headerTitleStyle: { fontFamily: 'Poppins_700Bold' },
                          }}
                        >
                          <Stack.Screen name="index" options={{ title: 'Iniciar Sesión', headerShown: false }} />
                          <Stack.Screen name="products" options={{ title: 'Catálogo', headerBackVisible: false }} />
                          <Stack.Screen name="cart" options={{ title: 'Carrito de Compras' }} />
                          <Stack.Screen name="share-cart" options={{ title: 'Compartir Carrito', presentation: 'modal' }} />
                          <Stack.Screen name="profile" options={{ title: 'Mi Perfil' }} />
                          <Stack.Screen name="history" options={{ title: 'Mis Pedidos' }} />
                          <Stack.Screen name="product/[id]" options={{ title: 'Detalle del Producto' }} />
                          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
                          <Stack.Screen name="scanner" options={{ headerShown: false, presentation: 'modal' }} />
                          <Stack.Screen name="map" options={{ title: 'Nuestras Sucursales' }} />
                          <Stack.Screen name="chat" options={{ title: 'Asistente Virtual', presentation: 'modal' }} />
                          <Stack.Screen name="admin" options={{ title: 'Dashboard', presentation: 'modal' }} />
                          <Stack.Screen name="wishlist" options={{ title: 'Lista de Deseos' }} />
                          <Stack.Screen name="compare" options={{ title: 'Comparador', presentation: 'modal' }} />
                          <Stack.Screen name="vision" options={{ title: 'Identificador IA', presentation: 'modal' }} />
                          <Stack.Screen name="builder" options={{ title: 'PC Builder', presentation: 'modal' }} />
                          <Stack.Screen name="news" options={{ title: 'Hardware News', presentation: 'modal' }} />
                          <Stack.Screen name="diagnostic" options={{ title: 'Diagnóstico Nexus', presentation: 'modal' }} />
                          <Stack.Screen name="challenge" options={{ title: 'PC Challenge', presentation: 'modal' }} />
                          <Stack.Screen name="benchmark" options={{ title: 'Benchmarks', presentation: 'modal' }} />
                          <Stack.Screen name="showroom" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
                        </Stack>
                      </SecurityLayer>
                    </GlobalUIEffects>
                  </CartProvider>
                </AchievementsProvider>
              </CommunityProvider>
            </CompareProvider>
          </WishlistProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    backgroundColor: '#ff3b30',
    padding: 10,
    paddingTop: 50,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  offlineText: {
    color: '#fff',
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
  },
  lockedContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedText: {
    color: '#fff',
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
  },
  blueLightFilter: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 150, 0, 0.15)',
    zIndex: 99999,
  },
});
