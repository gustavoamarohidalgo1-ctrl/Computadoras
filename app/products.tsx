import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, useWindowDimensions, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Image as ExpoImage } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { products } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import ProductSkeleton from '../components/ProductSkeleton';
import { triggerHaptic } from '../utils/haptics';
import { playSound } from '../utils/audio';
import { getSmartFilter } from '../utils/gemini';

const AnimatedImage = Animated.createAnimatedComponent(ExpoImage) as any;

export default function ProductsScreen() {
  const router = useRouter();
  const { logout, user, isGuest } = useAuth();
  const { colors, isDark, isEcoMode } = useTheme();
  const { toggleFavorite, isFavorite } = useWishlist();
  const { addToCompare, isComparing, comparisonItems } = useCompare();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isAiFiltering, setIsAiFiltering] = useState(false);
  const [filteredIds, setFilteredIds] = useState<string[] | null>(null);
  const [logoTaps, setLogoTaps] = useState(0);

  const { width } = useWindowDimensions();
  const { t } = useTranslation();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (logoTaps >= 3) {
      triggerHaptic('heavy');
      Alert.alert("💎 ¡Huevo de Pascua!", "Has desbloqueado el Modo Secreto. ¡Ganaste 500 PC Coins!", [
        { text: "¡Genial!", onPress: () => {
          setLogoTaps(0);
        }}
      ]);
    }
    const timer = setTimeout(() => setLogoTaps(0), 2000);
    return () => clearTimeout(timer);
  }, [logoTaps]);

  useSpeechRecognitionEvent("start", () => setIsListening(true));
  useSpeechRecognitionEvent("end", () => setIsListening(false));
  useSpeechRecognitionEvent("result", (event) => {
    const text = event.results[0]?.transcript || "";
    setSearchQuery(text);
    triggerHaptic('medium');
    handleMagicSearch(text);
  });

  const handleVoiceSearch = async () => {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) return;
    
    if (isListening) {
      ExpoSpeechRecognitionModule.stop();
    } else {
      triggerHaptic('light');
      ExpoSpeechRecognitionModule.start({ lang: "es-MX" });
    }
  };

  const handleMagicSearch = async (query: string) => {
    if (!query.trim()) {
      setFilteredIds(null);
      return;
    }
    setIsAiFiltering(true);
    triggerHaptic('medium');
    const ids = await getSmartFilter(query);
    setFilteredIds(ids.length > 0 ? ids : []);
    setIsAiFiltering(false);
    triggerHaptic('success');
  };

  const numColumns = width > 1024 ? 4 : width > 600 ? 3 : 1;

  const displayProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAi = filteredIds ? filteredIds.includes(p.id) : true;
    return matchesSearch && matchesAi;
  });

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const navigateToCart = () => {
    if (isGuest) {
      Alert.alert("Inicia Sesión", "Debes tener una cuenta para usar el carrito.", [
        { text: "Cancelar", style: "cancel" },
        { text: "Ir a Login", onPress: () => router.replace('/') }
      ]);
    } else {
      router.push('/cart');
    }
  };

  const renderHeader = () => {
    const headerContent = (
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={1} onPress={() => setLogoTaps(prev => prev + 1)}>
          <Text style={[styles.greeting, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>
            {isGuest ? 'Modo Invitado' : `Hola, ${user?.name}`}
          </Text>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{t('catalog')}</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/showroom')}>
            <Ionicons name="aperture-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/news')}>
            <Ionicons name="newspaper-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/builder')}>
            <Ionicons name="build-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          {comparisonItems.length > 0 && (
            <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/compare')}>
              <Ionicons name="git-compare" size={24} color={colors.primary} />
              <View style={styles.badgeCount}><Text style={styles.badgeText}>{comparisonItems.length}</Text></View>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/vision')}>
            <Ionicons name="eye-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/wishlist')}>
            <Ionicons name="heart-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          {!isGuest && (
            <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/profile')}>
              <Ionicons name="person-circle-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.iconBtn} onPress={navigateToCart}>
            <Ionicons name="cart-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#ff3b30" />
          </TouchableOpacity>
        </View>
      </View>
    );

    if (isEcoMode) {
      return <View style={[styles.headerBlur, { backgroundColor: colors.card }]}>{headerContent}</View>;
    }

    return (
      <BlurView intensity={90} tint={isDark ? 'dark' : 'light'} style={styles.headerBlur}>
        {headerContent}
      </BlurView>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom', 'left', 'right']}>
      {renderHeader()}

      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}
          placeholder={t('search_placeholder')}
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={() => handleMagicSearch(searchQuery)}
        />
        {isAiFiltering ? <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 8 }} /> : (
          <TouchableOpacity onPress={() => handleMagicSearch(searchQuery)} style={styles.voiceBtn}>
            <Ionicons name="sparkles" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleVoiceSearch} style={styles.voiceBtn}>
          <Ionicons name={isListening ? "mic" : "mic-outline"} size={22} color={isListening ? "#ff3b30" : colors.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.listContainer}>
           <ProductSkeleton />
           <ProductSkeleton />
        </View>
      ) : (
        <FlashList
          {...({
            data: displayProducts,
            keyExtractor: (item: any) => item.id,
            numColumns: numColumns,
            estimatedItemSize: 200,
            contentContainerStyle: styles.listContainer,
            renderItem: ({ item }: any) => (
              <TouchableOpacity 
                style={[styles.card, { 
                  backgroundColor: colors.card,
                  flex: numColumns > 1 ? 1 / numColumns : 1, 
                  marginHorizontal: numColumns > 1 ? 8 : 0 
                }]}
                activeOpacity={0.8}
                onPress={() => {
                  triggerHaptic('light');
                  playSound('click');
                  router.push(`/product/${item.id}`);
                }}
              >
                <AnimatedImage 
                  source={{ uri: item.image }} 
                  style={styles.image} 
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  sharedTransitionTag={`image-${item.id}`}
                />
                <TouchableOpacity 
                  onPress={() => {
                    toggleFavorite(item.id);
                    triggerHaptic('medium');
                  }} 
                  style={styles.favBtn}
                >
                  <Ionicons name={isFavorite(item.id) ? "heart" : "heart-outline"} size={22} color={isFavorite(item.id) ? "#ff3b30" : "#fff"} />
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => {
                    addToCompare(item);
                    triggerHaptic('medium');
                  }} 
                  style={styles.compareBtn}
                >
                  <Ionicons name="git-compare" size={20} color={isComparing(item.id) ? colors.primary : "#fff"} />
                </TouchableOpacity>

                <View style={styles.cardInfo}>
                  <Text style={[styles.name, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{item.name}</Text>
                  <Text style={[styles.description, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]} numberOfLines={2}>{item.description}</Text>
                  <Text style={[styles.price, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>${item.price.toLocaleString()}</Text>
                </View>
              </TouchableOpacity>
            )
          } as any)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBlur: {
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: 'rgba(150,150,150,0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  greeting: {
    fontSize: 10,
  },
  title: {
    fontSize: 22,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    marginLeft: 10,
    position: 'relative',
  },
  badgeCount: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff3b30',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  voiceBtn: {
    padding: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    width: '100%',
    height: 180,
  },
  favBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 8,
    borderRadius: 20,
  },
  compareBtn: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 8,
    borderRadius: 20,
  },
  cardInfo: {
    padding: 16,
  },
  name: {
    fontSize: 18,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    marginBottom: 10,
    lineHeight: 20,
  },
  price: {
    fontSize: 18,
  },
});
