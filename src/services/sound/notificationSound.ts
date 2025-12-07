import { Audio } from 'expo-av';
import { Platform } from 'react-native';

let sound: Audio.Sound | null = null;

// Initialize audio
export const initializeAudio = async () => {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
  } catch (error) {
    console.error('Error initializing audio:', error);
  }
};

// Play notification sound
export const playNotificationSound = async () => {
  try {
    // Unload previous sound if exists
    if (sound) {
      await sound.unloadAsync();
      sound = null;
    }

    // Create and load sound
    // For web and mobile, use a notification sound URL
    const soundUri = Platform.OS === 'web'
      ? 'https://notificationsounds.com/storage/sounds/file-sounds-1150-pristine.mp3'
      : 'https://notificationsounds.com/storage/sounds/file-sounds-1150-pristine.mp3';

    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: soundUri },
      { shouldPlay: true, volume: 0.5 }
    );

    sound = newSound;

    // Unload after playing
    sound.setOnPlaybackStatusUpdate(async (status) => {
      if (status.isLoaded && status.didJustFinish) {
        await sound?.unloadAsync();
        sound = null;
      }
    });
  } catch (error) {
    console.error('Error playing notification sound:', error);
  }
};

// Vibrate device (for mobile)
export const vibrateDevice = async () => {
  if (Platform.OS !== 'web') {
    try {
      const { Vibration } = await import('react-native');
      Vibration.vibrate(200); // Vibrate for 200ms
    } catch (error) {
      console.error('Error vibrating device:', error);
    }
  }
};

// Play notification with sound and vibration
export const playNotificationAlert = async () => {
  await Promise.all([
    playNotificationSound(),
    vibrateDevice(),
  ]);
};
