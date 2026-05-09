import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';

export default function Product3DView({ color = '#007AFF' }: { color?: string }) {
  const onContextCreate = async (gl: any) => {
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 3;

    const renderer = new Renderer({ gl }) as any;
    renderer.setSize(width, height);

    // Laptop Body (Representativo)
    const geometry = new THREE.BoxGeometry(2, 0.1, 1.5);
    const material = new THREE.MeshPhongMaterial({ color });
    const laptopBase = new THREE.Mesh(geometry, material);
    scene.add(laptopBase);

    // Screen
    const screenGeo = new THREE.BoxGeometry(2, 1.3, 0.05);
    const screenMat = new THREE.MeshPhongMaterial({ color: '#111' });
    const laptopScreen = new THREE.Mesh(screenGeo, screenMat);
    laptopScreen.position.y = 0.7;
    laptopScreen.position.z = -0.7;
    laptopScreen.rotation.x = -0.2;
    scene.add(laptopScreen);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const animate = () => {
      requestAnimationFrame(animate);
      
      laptopBase.rotation.y += 0.01;
      laptopScreen.rotation.y += 0.01;
      
      renderer.render(scene, camera);
      gl.endFrameEXP();
    };
    
    animate();
  };

  return (
    <View style={styles.container}>
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 250,
    width: '100%',
    backgroundColor: 'transparent',
    marginVertical: 10,
  },
});
