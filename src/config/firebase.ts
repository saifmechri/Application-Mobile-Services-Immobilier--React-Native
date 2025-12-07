import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD_0c0d44A1QmV1hCNrISEzggV6iv0Cbo4",
  authDomain: "immo-app-3em.firebaseapp.com",
  projectId: "immo-app-3em",
  storageBucket: "immo-app-3em.firebasestorage.app",
  messagingSenderId: "516423305232",
  appId: "1:516423305232:android:cab1da0b245f0f448b6295",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
