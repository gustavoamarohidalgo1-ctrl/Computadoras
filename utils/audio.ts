import { Audio } from 'expo-av';

export const playSound = async (type: 'success' | 'click' | 'delete') => {
  const sounds = {
    success: 'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3',
    click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
    delete: 'https://assets.mixkit.co/active_storage/sfx/2/2-preview.mp3',
  };

  try {
    const { sound } = await Audio.Sound.createAsync({ uri: sounds[type] });
    await sound.playAsync();
    
    // Unload from memory after playing
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
  } catch (error) {
    console.log('Error playing sound', error);
  }
};
