import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gyroscope } from 'expo-sensors';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Image as ExpoImage } from 'expo-image';

export default function ParallaxImage({ source, borderRadius = 16 }: { source: string, borderRadius?: number }) {
  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  useEffect(() => {
    Gyroscope.setUpdateInterval(16); // 60fps
    const subscription = Gyroscope.addListener(({ x, y }) => {
      tiltX.value = withSpring(y * 15, { damping: 10 });
      tiltY.value = withSpring(x * 15, { damping: 10 });
    });

    return () => subscription.remove();
  }, [tiltX, tiltY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tiltX.value },
      { translateY: tiltY.value },
      { scale: 1.05 } // Slightly larger to avoid seeing edges
    ],
  }));

  return (
    <View style={[styles.container, { borderRadius }]}>
      <Animated.View style={[styles.imageWrapper, animatedStyle]}>
        <ExpoImage 
          source={{ uri: source }} 
          style={styles.image} 
          contentFit="cover"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 300,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  }
});
