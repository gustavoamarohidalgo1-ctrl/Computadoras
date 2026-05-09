import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { Skeleton } from 'moti/skeleton';
import { useTheme } from '../context/ThemeContext';

export default function ProductSkeleton() {
  const { colors, isDark } = useTheme();
  const colorMode = isDark ? 'dark' : 'light';

  return (
    <MotiView
      transition={{
        type: 'timing',
      }}
      style={styles.container}
      animate={{ backgroundColor: colors.card }}
    >
      <Skeleton colorMode={colorMode} width={'100%'} height={180} />
      <View style={styles.content}>
        <Skeleton colorMode={colorMode} width={'70%'} height={20} />
        <View style={{ height: 8 }} />
        <Skeleton colorMode={colorMode} width={'90%'} height={15} />
        <View style={{ height: 4 }} />
        <Skeleton colorMode={colorMode} width={'90%'} height={15} />
        <View style={{ height: 12 }} />
        <Skeleton colorMode={colorMode} width={'40%'} height={24} />
      </View>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  content: {
    padding: 16,
  },
});
