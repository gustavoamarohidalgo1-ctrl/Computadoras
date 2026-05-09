import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import * as Speech from 'expo-speech';
import { useVideoPlayer, VideoView } from 'expo-video';
import { products } from '../../data/products';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useAuth } from '../../context/AuthContext';
import { useCommunity } from '../../context/CommunityContext';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { triggerHaptic } from '../../utils/haptics';
import { playSound } from '../../utils/audio';
import Product3DView from '../../components/Product3DView';
import ParallaxImage from '../../components/ParallaxImage';

const videoSource = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { addItem } = useCart();
  const { colors, borderRadius } = useTheme();
  const { toggleFavorite, isFavorite } = useWishlist();
  const { addToCompare, isComparing } = useCompare();
  const { user, isGuest } = useAuth();
  const { reviews, loadReviews, addReview, getAverageRating } = useCommunity();
  const { t } = useTranslation();
  
  const [userRating, setUserRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (id) loadReviews(id);
  }, [id, loadReviews]);

  const player = useVideoPlayer(videoSource, player => {
    player.loop = true;
    player.pause();
  });

  const product = products.find(p => p.id === id);

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Producto no encontrado.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAddToCart = () => {
    if (isGuest) {
      Alert.alert("Inicia Sesión", "Debes tener una cuenta para comprar.", [
        { text: "Cancelar", style: "cancel" },
        { text: "Ir a Login", onPress: () => router.replace('/') }
      ]);
      return;
    }
    addItem(product);
    triggerHaptic('success');
    playSound('click');
    Alert.alert(t('success'), `${product.name} ${t('cart_added')}`, [
      { text: t('cart_continue'), style: 'cancel' },
      { text: t('cart_go'), onPress: () => router.push('/cart') }
    ]);
  };

  const handleShare = async () => {
    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(`ventadecomputadoras://product/${product.id}`, {
        dialogTitle: `${product.name}`,
      });
    } else {
      Alert.alert(t('notice'), t('share_unavailable'));
    }
  };

  const handleTTS = () => {
    Speech.speak(`${product.name}. Precio: ${product.price} dólares. Descripción: ${product.description}`, {
      language: 'es-MX',
    });
  };

  const handleSubmitReview = async () => {
    if (isGuest) {
      Alert.alert("Inicia Sesión", "Inicia sesión para dejar una reseña.");
      return;
    }
    if (!comment.trim()) {
      Alert.alert("Error", "El comentario no puede estar vacío.");
      return;
    }
    await addReview(product.id, user?.name || user?.username || 'Usuario', userRating, comment);
    setComment('');
    triggerHaptic('success');
    Alert.alert("¡Gracias!", "Tu reseña ha sido publicada.");
  };

  const avgRating = getAverageRating(product.id);
  const productReviews = reviews[product.id] || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView>
        <ParallaxImage source={product.image} borderRadius={0} />
        
        <TouchableOpacity 
          onPress={() => toggleFavorite(product.id)} 
          style={[styles.floatingFav, { backgroundColor: colors.card }]}
        >
          <Ionicons name={isFavorite(product.id) ? "heart" : "heart-outline"} size={28} color={isFavorite(product.id) ? "#ff3b30" : colors.text} />
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => {
            addToCompare(product);
            triggerHaptic('medium');
            router.push('/compare');
          }} 
          style={[styles.floatingCompare, { backgroundColor: colors.card }]}
        >
          <Ionicons name="git-compare" size={28} color={isComparing(product.id) ? colors.primary : colors.text} />
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{product.name}</Text>
            <TouchableOpacity onPress={handleTTS} style={[styles.ttsBtn, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="volume-high-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map(star => (
              <Ionicons key={star} name={star <= avgRating ? "star" : "star-outline"} size={16} color="#FFD700" />
            ))}
            <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
              ({productReviews.length} reseñas)
            </Text>
          </View>

          <Text style={[styles.price, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>
            ${product.price.toLocaleString()}
          </Text>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Inclinación 3D (Giroscopio)</Text>
          <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 10 }}>Mueve tu teléfono para ver profundidad</Text>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Vista Galáctica 3D</Text>
          <Product3DView color={colors.primary} />

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Video Promocional</Text>
          <View style={[styles.videoContainer, { borderRadius }]}>
            <VideoView style={styles.video} player={player} allowsFullscreen allowsPictureInPicture />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>{t('description')}</Text>
          <Text style={[styles.description, { color: colors.textSecondary, fontFamily: 'Poppins_400Regular' }]}>{product.description}</Text>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Reseñas de la Comunidad</Text>
          
          {!isGuest && (
            <View style={[styles.reviewInput, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Deja tu calificación:</Text>
              <View style={styles.starSelector}>
                {[1, 2, 3, 4, 5].map(star => (
                  <TouchableOpacity key={star} onPress={() => setUserRating(star)}>
                    <Ionicons name={star <= userRating ? "star" : "star-outline"} size={28} color="#FFD700" />
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={[styles.commentInput, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border, borderRadius: borderRadius / 2 }]}
                placeholder="Escribe tu comentario..."
                placeholderTextColor={colors.textSecondary}
                value={comment}
                onChangeText={setComment}
                multiline
              />
              <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.primary, borderRadius: borderRadius / 2 }]} onPress={handleSubmitReview}>
                <Text style={styles.submitBtnText}>Publicar Reseña</Text>
              </TouchableOpacity>
            </View>
          )}

          {productReviews.map((item) => (
            <View key={item.id} style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
              <View style={styles.reviewHeader}>
                <Text style={[styles.reviewer, { color: colors.text }]}>{item.username}</Text>
                <View style={styles.stars}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <Ionicons key={star} name={star <= item.rating ? "star" : "star-outline"} size={12} color="#FFD700" />
                  ))}
                </View>
              </View>
              <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>{item.comment}</Text>
              <Text style={styles.reviewDate}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity style={[styles.shareBtn, { borderColor: colors.primary, borderRadius: borderRadius / 2 }]} onPress={handleShare}>
          <Ionicons name="share-social-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.addToCartBtn, { backgroundColor: colors.primary, borderRadius: borderRadius / 2 }]} onPress={handleAddToCart}>
          <Ionicons name="cart" size={20} color="#fff" />
          <Text style={[styles.addToCartText, { fontFamily: 'Poppins_700Bold' }]}>{t('add_cart')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    marginBottom: 16,
  },
  backBtn: {
    padding: 12,
  },
  backBtnText: {
    fontWeight: 'bold',
  },
  image: {
    width: '100%',
    height: 300,
  },
  floatingFav: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 12,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  floatingCompare: {
    position: 'absolute',
    top: 90,
    right: 20,
    padding: 12,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  infoContainer: {
    padding: 20,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  name: {
    flex: 1,
    fontSize: 24,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  ttsBtn: {
    padding: 8,
    borderRadius: 20,
  },
  price: {
    fontSize: 22,
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  videoContainer: {
    height: 200,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
  },
  reviewInput: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  starSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  commentInput: {
    borderWidth: 1,
    padding: 12,
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  submitBtn: {
    padding: 12,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  reviewCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewer: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  stars: {
    flexDirection: 'row',
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 10,
    color: '#999',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    alignItems: 'center',
    gap: 16,
  },
  shareBtn: {
    padding: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  addToCartText: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 8,
  },
});
