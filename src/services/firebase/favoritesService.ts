import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Favorite } from '../../types';

const FAVORITES_COLLECTION = 'favorites';

// Get user favorites
export const getUserFavorites = async (userId: string): Promise<string[]> => {
  const docRef = doc(db, FAVORITES_COLLECTION, userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data() as Favorite;
    return data.propertyIds || [];
  }

  return [];
};

// Add property to favorites
export const addToFavorites = async (userId: string, propertyId: string): Promise<void> => {
  const docRef = doc(db, FAVORITES_COLLECTION, userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    await updateDoc(docRef, {
      propertyIds: arrayUnion(propertyId),
    });
  } else {
    await setDoc(docRef, {
      userId,
      propertyIds: [propertyId],
    });
  }
};

// Remove property from favorites
export const removeFromFavorites = async (userId: string, propertyId: string): Promise<void> => {
  const docRef = doc(db, FAVORITES_COLLECTION, userId);
  await updateDoc(docRef, {
    propertyIds: arrayRemove(propertyId),
  });
};

// Check if property is favorited
export const isFavorite = async (userId: string, propertyId: string): Promise<boolean> => {
  const favorites = await getUserFavorites(userId);
  return favorites.includes(propertyId);
};

// Toggle favorite status
export const toggleFavorite = async (userId: string, propertyId: string): Promise<boolean> => {
  const isCurrentlyFavorite = await isFavorite(userId, propertyId);
  
  if (isCurrentlyFavorite) {
    await removeFromFavorites(userId, propertyId);
    return false;
  } else {
    await addToFavorites(userId, propertyId);
    return true;
  }
};
