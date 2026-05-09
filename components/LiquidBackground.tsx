import React, { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { Canvas, Rect, LinearGradient, vec } from "@shopify/react-native-skia";
import { useSharedValue, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';

export const LiquidBackground = () => {
  const { width, height } = useWindowDimensions();
  const { isEcoMode } = useTheme();
  const t = useSharedValue(0);

  useEffect(() => {
    if (isEcoMode) return;
    
    t.value = withRepeat(
      withTiming(1, { duration: 10000, easing: Easing.linear }),
      -1,
      true
    );
  }, [t, isEcoMode]);

  if (isEcoMode) return null;

  // Gradient animation using Skia with Reanimated shared values
  return (
    <Canvas style={{ position: 'absolute', width, height, zIndex: -1 }}>
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient
          start={vec(0, 0)}
          end={vec(width, height)}
          colors={["#007AFF15", "#5856D615", "#AF52DE15"]}
        />
      </Rect>
    </Canvas>
  );
};
