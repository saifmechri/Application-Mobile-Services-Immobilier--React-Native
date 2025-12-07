import { doc, getDoc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { User } from '../../types';

const USERS_COLLECTION = 'users';

// Get user by ID
export const getUserById = async (userId: string): Promise<User> => {
  const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
  
  if (!userDoc.exists()) {
    throw new Error('User not found');
  }

  return {
    id: userDoc.id,
    ...userDoc.data(),
    createdAt: userDoc.data().createdAt?.toDate(),
    updatedAt: userDoc.data().updatedAt?.toDate(),
  } as User;
};

// Create or update user
export const createOrUpdateUser = async (
  userId: string,
  userData: Partial<User>
): Promise<void> => {
  const userRef = doc(db, USERS_COLLECTION, userId);
  const userDoc = await getDoc(userRef);

  if (userDoc.exists()) {
    // Update existing user
    await updateDoc(userRef, {
      ...userData,
      updatedAt: Timestamp.now(),
    });
  } else {
    // Create new user
    await setDoc(userRef, {
      ...userData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  }
};

// Update user profile
export const updateUserProfile = async (
  userId: string,
  updates: Partial<User>
): Promise<void> => {
  const userRef = doc(db, USERS_COLLECTION, userId);
  
  // Remove undefined values from updates
  const cleanUpdates: any = {
    updatedAt: Timestamp.now(),
  };
  
  Object.keys(updates).forEach(key => {
    const value = updates[key as keyof User];
    if (value !== undefined) {
      cleanUpdates[key] = value;
    }
  });
  
  await updateDoc(userRef, cleanUpdates);
};
