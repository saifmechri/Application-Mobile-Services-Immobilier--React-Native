import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { getUnreadMessagesCount } from '../firebase/messageService';
import { playNotificationAlert } from '../sound/notificationSound';

/**
 * Hook to listen for new messages and play notification sound
 * @param userId - The current user's ID
 */
export const useMessageListener = (userId: string | undefined) => {
  const lastMessageCount = useRef<number>(0);
  const isFirstLoad = useRef<boolean>(true);
  const appState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    if (!userId) return;

    let intervalId: NodeJS.Timeout;

    // Check for new messages every 2 seconds
    const checkForNewMessages = async () => {
      try {
        const currentCount = await getUnreadMessagesCount(userId);
        
        // Play sound only if:
        // 1. App is in foreground
        // 2. Message count increased
        // 3. Not the first load
        if (
          appState.current === 'active' &&
          currentCount > lastMessageCount.current &&
          !isFirstLoad.current
        ) {
          console.log('New message detected! Playing sound...');
          await playNotificationAlert();
        }

        lastMessageCount.current = currentCount;
        isFirstLoad.current = false;
      } catch (error) {
        console.error('Error checking for new messages:', error);
      }
    };

    // Monitor app state (foreground/background)
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Start polling
    checkForNewMessages();
    intervalId = setInterval(checkForNewMessages, 2000);

    // Cleanup
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
      subscription.remove();
    };
  }, [userId]);
};
