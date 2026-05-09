import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { exportFullBackup, importFullBackup } from './database';
import { Alert } from 'react-native';

export const handleExportBackup = async () => {
  try {
    const dbData = await exportFullBackup();
    const userData = await AsyncStorage.getItem('user');
    const accent = await AsyncStorage.getItem('accentColor');
    const radius = await AsyncStorage.getItem('radiusStyle');
    
    const backup = {
      db: dbData,
      settings: {
        user: userData ? JSON.parse(userData) : null,
        accent,
        radius,
      },
      version: '1.0',
      timestamp: new Date().toISOString(),
    };

    const fileUri = (FileSystem as any).documentDirectory + 'backup_tienda.pcstore';
    await (FileSystem as any).writeAsStringAsync(fileUri, JSON.stringify(backup));

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, { mimeType: 'application/json', dialogTitle: 'Guardar Respaldo' });
    }
  } catch (error) {
    console.error(error);
    Alert.alert("Error", "No se pudo crear el respaldo.");
  }
};

export const handleImportBackup = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*', // En Android/iOS se filtrará por extensión o el usuario elegirá
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets) return;

    const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
    const backup = JSON.parse(fileContent);

    if (backup.db) {
      await importFullBackup(backup.db);
    }

    if (backup.settings) {
      const { user, accent, radius } = backup.settings;
      if (user) await AsyncStorage.setItem('user', JSON.stringify(user));
      if (accent) await AsyncStorage.setItem('accentColor', accent);
      if (radius) await AsyncStorage.setItem('radiusStyle', radius);
    }

    Alert.alert("¡Éxito!", "Respaldo restaurado. Reinicia la app para ver los cambios.");
  } catch (error) {
    console.error(error);
    Alert.alert("Error", "El archivo de respaldo no es válido.");
  }
};
