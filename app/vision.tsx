import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { identifyHardware } from '../utils/gemini';
import { triggerHaptic } from '../utils/haptics';

export default function VisionScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsTyping] = useState(false);
  const cameraRef = useRef<any>(null);
  const router = useRouter();
  const { colors, isDark } = useTheme();

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center' }}>Permiso de cámara requerido.</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.btn}>
          <Text style={{ color: '#fff' }}>Dar Permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      const data = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      setPhoto(data.uri);
      setIsTyping(true);
      triggerHaptic('medium');

      try {
        const result = await identifyHardware(data.base64);
        setAnalysis(result);
        triggerHaptic('success');
      } catch {
        Alert.alert("Error", "No se pudo analizar la imagen.");
      } finally {
        setIsTyping(false);
      }
    }
  };

  const reset = () => {
    setPhoto(null);
    setAnalysis(null);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={isDark ? '#fff' : '#000'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text, fontFamily: 'Poppins_700Bold' }]}>Identificador IA</Text>
        <View style={{ width: 28 }} />
      </View>

      {!photo ? (
        <CameraView style={styles.camera} ref={cameraRef}>
          <View style={styles.overlay}>
            <View style={styles.reticle} />
            <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
              <View style={styles.captureBtnInner} />
            </TouchableOpacity>
          </View>
        </CameraView>
      ) : (
        <ScrollView contentContainerStyle={styles.resultContainer}>
          <Image source={{ uri: photo }} style={styles.preview} />
          <View style={[styles.analysisCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {isAnalyzing ? (
              <View style={styles.loading}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.text }]}>Gemini está analizando tu hardware...</Text>
              </View>
            ) : (
              <>
                <Text style={[styles.analysisTitle, { color: colors.primary, fontFamily: 'Poppins_700Bold' }]}>Análisis de IA:</Text>
                <Text style={[styles.analysisText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>{analysis}</Text>
                <TouchableOpacity style={[styles.resetBtn, { backgroundColor: colors.primary }]} onPress={reset}>
                  <Text style={styles.resetBtnText}>Tomar otra foto</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerTitle: {
    fontSize: 18,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reticle: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 20,
  },
  captureBtn: {
    position: 'absolute',
    bottom: 40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBtnInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  resultContainer: {
    padding: 20,
  },
  preview: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    marginBottom: 20,
  },
  analysisCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 200,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
  },
  analysisTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  analysisText: {
    fontSize: 15,
    lineHeight: 24,
  },
  resetBtn: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  btn: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 20,
  },
});
