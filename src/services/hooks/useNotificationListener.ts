import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { playNotificationAlert } from '../sound/notificationSound';

const NOTIFICATIONS_COLLECTION = 'notifications';

export const useNotificationListener = (userId: string | undefined) => {
  const lastNotificationCount = useRef<number>(0);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const isFirstLoad = useRef<boolean>(true);

  useEffect(() => {
    if (!userId) return;

    // Listen to app state changes
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      appState.current = nextAppState;
    });

    // Listen to new notifications
    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', userId),
      where('read', '==', false)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const currentCount = snapshot.size;

      // Skip sound on first load
      if (isFirstLoad.current) {
        lastNotificationCount.current = currentCount;
        isFirstLoad.current = false;
        return;
      }

      // Play sound only if:
      // 1. App is in foreground
      // 2. New notifications arrived (count increased)
      if (
        appState.current === 'active' &&
        currentCount > lastNotificationCount.current
      ) {
        console.log('New notification received, playing sound...');
        playNotificationAlert();
      }

      lastNotificationCount.current = currentCount;
    });

    return () => {
      subscription.remove();
      unsubscribe();
    };
  }, [userId]);
};
