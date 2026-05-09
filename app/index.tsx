import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const router = useRouter();
  const { user, isGuest, login, continueAsGuest, isLoading, hasSeenOnboarding } = useAuth();
  const { t } = useTranslation();

  useEffect(() => {
    (async () => {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsBiometricSupported(compatible);
    })();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (!hasSeenOnboarding) {
        router.replace('/onboarding');
      } else if (user || isGuest) {
        router.replace('/products');
      }
    }
  }, [user, isGuest, isLoading, hasSeenOnboarding, router]);

  const handleLogin = async () => {
    if (username.trim() && password.trim()) {
      await login(username);
    } else {
      Alert.alert(t('error'), t('login_error'));
    }
  };

  const handleGuest = () => {
    continueAsGuest();
  };

  const handleBiometricAuth = async () => {
    try {
      const biometricAuth = await LocalAuthentication.authenticateAsync({
        promptMessage: t('login_title'),
        disableDeviceFallback: false,
      });

      if (biometricAuth.success) {
        await login(username || 'UsuarioBiometrico');
      } else {
        Alert.alert(t('error'), t('auth_failed'));
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>VentaDeComputadoras</Text>
        <Text style={styles.subtitle}>Ingresa a tu cuenta</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Usuario"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.guestButton} onPress={handleGuest}>
          <Text style={styles.guestButtonText}>Explorar como Invitado</Text>
        </TouchableOpacity>

        {isBiometricSupported && (
          <TouchableOpacity style={styles.bioButton} onPress={handleBiometricAuth}>
            <Ionicons name="finger-print" size={24} color="#007AFF" />
            <Text style={styles.bioButtonText}>Usar Biometría</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
  },
  formContainer: {
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  guestButton: {
    marginTop: 16,
    padding: 16,
    alignItems: 'center',
  },
  guestButtonText: {
    color: '#666',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  bioButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
  },
  bioButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
