import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeviceMotion } from 'expo-sensors';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image as ExpoImage } from 'expo-image';

export default function ShowroomScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  
  const rotationX = useSharedValue(0);
  const rotationY = useSharedValue(0);

  useEffect(() => {
    DeviceMotion.setUpdateInterval(16);
    const subscription = DeviceMotion.addListener(({ rotation }) => {
      // Gamma is left/right tilt, Beta is front/back tilt
      rotationX.value = withSpring(rotation.gamma * 50, { damping: 15 });
      rotationY.value = withSpring(rotation.beta * 50, { damping: 15 });
    });

    return () => subscription.remove();
  }, [rotationX, rotationY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { rotateY: `${rotationX.value / 10}deg` },
      { rotateX: `${-rotationY.value / 10}deg` },
      { scale: 1.1 }
    ],
  }));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Showroom 360°</Text>
      </View>

      <View style={styles.showroomContainer}>
        <Animated.View style={[styles.panoramaWrapper, animatedStyle]}>
          <ExpoImage 
            source={{ uri: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1200' }} 
            style={styles.panorama}
            contentFit="cover"
          />
          {/* Floating Product Simulation */}
          <View style={styles.floatingProduct}>
             <Ionicons name="laptop" size={100} color={colors.primary} />
             <Text style={{ color: '#fff', fontWeight: 'bold', marginTop: 10 }}>Nueva MacBook Pro</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>Mueve tu teléfono para explorar la tienda virtual</Text>
      </View>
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
    top: 60,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  closeBtn: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    marginLeft: 16,
  },
  showroomContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  panoramaWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panorama: {
    width: '120%',
    height: '120%',
    position: 'absolute',
    opacity: 0.6,
  },
  floatingProduct: {
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  instructions: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  instructionText: {
    color: '#fff',
    fontSize: 12,
  }
});
