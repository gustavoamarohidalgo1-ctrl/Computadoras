import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme, ThemeMode, SkinType } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { triggerHaptic } from '../utils/haptics';
import { handleExportBackup, handleImportBackup } from '../utils/backup';

export default function ProfileScreen() {
  const { user, updateProfile, logout, level, isGuest } = useAuth();
  const { mode, setTheme, colors, isDark, radiusStyle, setRadiusStyle, borderRadius, skin, setSkin, isBlueLightFilter, setBlueLightFilter } = useTheme();
  const { t } = useTranslation();
  
  const [name, setName] = useState(user?.name || '');
  const router = useRouter();

  const handleSave = async () => {
    if (name.trim()) {
      await updateProfile({ name });
      Alert.alert(t('success'), t('profile_updated'));
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      await updateProfile({ profilePic: result.assets[0].uri });
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const changeTheme = (newMode: ThemeMode) => {
    setTheme(newMode);
  };

  const handleAdminPress = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Acceso Restringido: Panel de Admin',
      fallbackLabel: 'Usar contraseña',
    });
    if (result.success) {
      triggerHaptic('success');
      router.push('/admin');
    } else {
      triggerHaptic('error');
    }
  };

  if (isGuest) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.empty}>
          <Ionicons name="person-outline" size={80} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.text, fontFamily: 'Poppins_400Regular' }]}>Inicia sesión para ver tu perfil.</Text>
          <TouchableOpacity 
            style={[styles.saveBtn, { backgroundColor: colors.primary, paddingHorizontal: 32 }]} 
            onPress={() => router.replace('/')}
          >
            <Text style={styles.saveBtnText}>Ir a Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView>
        <View style={[styles.header, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity onPress={pickImage} style={styles.imageContainer}>
            {user?.profilePic ? (
              <Image source={{ uri: user.profilePic }} style={styles.profileImage} />
            ) : (
              <View style={[styles.placeholderImage, { backgroundColor: colors.border }]}>
                <Ionicons name="person" size={50} color={colors.textSecondary} />
              </View>
            )}
            <View style={[styles.editIconContainer, { backgroundColor: colors.primary }]}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
          
          <Text style={[styles.username, { color: colors.textSecondary }]}>@{user?.username}</Text>
          
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Ionicons name="trophy" size={14} color="#fff" />
              <Text style={styles.badgeText}>{level}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: '#FFD700' }]}>
              <Ionicons name="rocket" size={14} color="#000" />
              <Text style={[styles.badgeText, { color: '#000' }]}>{user?.pcCoins} Coins</Text>
            </View>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.text }]}>Nombre completo</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text, borderRadius }]}
            value={name}
            onChangeText={setName}
            placeholder="Ingresa tu nombre"
            placeholderTextColor={colors.textSecondary}
          />

          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius }]} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Guardar Cambios</Text>
          </TouchableOpacity>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Personalización Galáctica</Text>
          
          <View style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Skin de la App</Text>
            <View style={styles.themeOptions}>
              {(['standard', 'cyberpunk', 'retro'] as SkinType[]).map(s => (
                <TouchableOpacity 
                  key={s}
                  onPress={() => { triggerHaptic('medium'); setSkin(s); }} 
                  style={skin === s ? [styles.activeThemeBtn, { backgroundColor: colors.primary }] : styles.themeBtn}
                >
                  <Text style={{ color: skin === s ? '#fff' : colors.text, fontSize: 10, fontWeight: 'bold' }}>{s.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>{t('theme')}</Text>
            <View style={styles.themeOptions}>
              <TouchableOpacity onPress={() => changeTheme('light')} style={mode === 'light' ? [styles.activeThemeBtn, { backgroundColor: colors.primary }] : styles.themeBtn}>
                <Ionicons name="sunny" size={20} color={mode === 'light' ? '#fff' : colors.text} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => changeTheme('dark')} style={mode === 'dark' ? [styles.activeThemeBtn, { backgroundColor: colors.primary }] : styles.themeBtn}>
                <Ionicons name="moon" size={20} color={mode === 'dark' ? '#fff' : colors.text} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => changeTheme('system')} style={mode === 'system' ? [styles.activeThemeBtn, { backgroundColor: colors.primary }] : styles.themeBtn}>
                <Ionicons name="phone-portrait" size={20} color={mode === 'system' ? '#fff' : colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Estilo de Bordes</Text>
            <View style={styles.themeOptions}>
              <TouchableOpacity 
                onPress={() => setRadiusStyle('modern')} 
                style={radiusStyle === 'modern' ? [styles.activeThemeBtn, { backgroundColor: colors.primary }] : styles.themeBtn}
              >
                <Ionicons name="apps-outline" size={20} color={radiusStyle === 'modern' ? '#fff' : colors.text} />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setRadiusStyle('classic')} 
                style={radiusStyle === 'classic' ? [styles.activeThemeBtn, { backgroundColor: colors.primary }] : styles.themeBtn}
              >
                <Ionicons name="square-outline" size={20} color={radiusStyle === 'classic' ? '#fff' : colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>Autonomía y Datos</Text>
          
          <View style={styles.backupRow}>
            <TouchableOpacity style={[styles.backupBtn, { backgroundColor: colors.primary, borderRadius }]} onPress={handleExportBackup}>
               <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
               <Text style={styles.backupBtnText}>Exportar Backup</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.backupBtn, { backgroundColor: '#34C759', borderRadius }]} onPress={handleImportBackup}>
               <Ionicons name="cloud-download-outline" size={20} color="#fff" />
               <Text style={styles.backupBtnText}>Importar Backup</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.settingRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius }]}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>Filtro Luz Azul</Text>
            <TouchableOpacity 
              onPress={() => { triggerHaptic('light'); setBlueLightFilter(!isBlueLightFilter); }} 
              style={[styles.settingBtn, { backgroundColor: isBlueLightFilter ? '#FF9500' : colors.primary }]}
            >
              <Text style={styles.settingBtnText}>{isBlueLightFilter ? 'Desactivar' : 'Activar'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.historyBtn, { backgroundColor: isDark ? '#1a3a5c' : '#e6f2ff', borderRadius }]} onPress={() => router.push('/challenge')}>
            <Ionicons name="game-controller-outline" size={20} color={colors.primary} />
            <Text style={[styles.historyBtnText, { color: colors.primary }]}>¡PC Challenge! (Gana Coins)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.historyBtn, { backgroundColor: isDark ? '#1a3a5c' : '#e6f2ff', marginTop: 0, borderRadius }]} onPress={handleAdminPress}>
            <Ionicons name="pie-chart-outline" size={20} color={colors.primary} />
            <Text style={[styles.historyBtnText, { color: colors.primary }]}>Panel de Administración</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#ff3b30" />
            <Text style={styles.logoutBtnText}>{t('logout')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  placeholderImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    padding: 8,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#fff',
  },
  username: {
    fontSize: 18,
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  form: {
    padding: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 16,
    fontSize: 16,
    marginBottom: 24,
  },
  saveBtn: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 24,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  settingBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  settingBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  themeOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  themeBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activeThemeBtn: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  backupRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  backupBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  backupBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    marginTop: 16,
    marginBottom: 16,
  },
  historyBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  logoutBtnText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
