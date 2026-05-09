import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function PerformanceMonitor() {
  const [fps, setFps] = useState(60);
  const [ram, setRam] = useState('N/A');

  useEffect(() => {
    let lastTime = Date.now();
    let frames = 0;

    const calculateFps = () => {
      const now = Date.now();
      frames++;
      if (now > lastTime + 1000) {
        setFps(Math.round((frames * 1000) / (now - lastTime)));
        lastTime = now;
        frames = 0;
      }
      requestAnimationFrame(calculateFps);
    };

    const request = requestAnimationFrame(calculateFps);
    
    const ramInterval = setInterval(() => {
      // Simulating dynamic RAM usage for the app context
      const usage = (Math.random() * 50 + 200).toFixed(1);
      setRam(`${usage} MB`);
    }, 2000);

    return () => {
      cancelAnimationFrame(request);
      clearInterval(ramInterval);
    };
  }, []);

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.badge}>
        <Text style={styles.text}>FPS: {fps}</Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.text}>RAM: {ram}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 99999,
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#00FF41',
  },
  text: {
    color: '#00FF41',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
});
