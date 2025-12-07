import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  Timestamp,
  orderBy,
  limit,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../config/firebase';

const NOTIFICATIONS_COLLECTION = 'notifications';

export enum NotificationType {
  PROPERTY_DELETED = 'property_deleted',
  PROPERTY_REPORTED = 'property_reported',
  MESSAGE_RECEIVED = 'message_received',
  SYSTEM = 'system',
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  propertyId?: string;
  read: boolean;
  createdAt: Date;
}

// Send a notification to a user
export const sendNotification = async (
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  propertyId?: string
): Promise<string> => {
  const docRef = await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
    userId,
    type,
    title,
    message,
    propertyId: propertyId || null,
    read: false,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

// Send notification for property deletion due to reports
export const notifyPropertyOwnerOfDeletion = async (
  ownerId: string,
  propertyTitle: string,
  propertyId: string,
  reportCount: number
): Promise<void> => {
  await sendNotification(
    ownerId,
    NotificationType.PROPERTY_DELETED,
    'Annonce supprimée',
    `Votre annonce "${propertyTitle}" a été supprimée en raison de ${reportCount} signalement(s). Si vous pensez qu'il s'agit d'une erreur, veuillez contacter le support.`,
    propertyId
  );
};

// Send notification to admin when a property is reported
export const notifyAdminOfNewReport = async (
  propertyId: string,
  propertyTitle: string,
  reporterName: string,
  reason: string
): Promise<void> => {
  try {
    console.log('Notifying admins of new report...');
    // Get all admin users
    const admins = await getAdminUsers();
    console.log('Found admins:', admins.length);
    
    // Send notification to each admin
    for (const admin of admins) {
      await sendNotification(
        admin.id,
        NotificationType.PROPERTY_REPORTED,
        'Nouveau signalement',
        `${reporterName} a signalé l'annonce "${propertyTitle}" pour: ${reason}`,
        propertyId
      );
      console.log('Notification sent to admin:', admin.id);
    }
  } catch (error) {
    console.error('Error notifying admins:', error);
  }
};

// Get all admin users
const getAdminUsers = async (): Promise<Array<{ id: string; email: string }>> => {
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('isAdmin', '==', true));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    email: doc.data().email,
  }));
};

// Get all notifications for a user
export const getUserNotifications = async (userId: string): Promise<Notification[]> => {
  const q = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where('userId', '==', userId),
    limit(50)
  );
  
  const querySnapshot = await getDocs(q);
  const notifications = querySnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
    } as Notification;
  });
  
  // Sort by createdAt desc on client side
  return notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Get unread notification count for a user
export const getUnreadNotificationCount = async (userId: string): Promise<number> => {
  const q = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where('userId', '==', userId),
    where('read', '==', false)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.size;
};

// Notify property owner (generic function)
export const notifyPropertyOwner = async (
  ownerId: string,
  title: string,
  message: string,
  propertyId?: string
): Promise<void> => {
  try {
    console.log('notifyPropertyOwner called with:', { ownerId, title, message, propertyId });
    
    if (!ownerId) {
      console.error('Owner ID is missing or undefined');
      throw new Error('ID du propriétaire manquant');
    }
    
    console.log('Sending notification...');
    await sendNotification(
      ownerId,
      NotificationType.SYSTEM,
      title,
      message,
      propertyId
    );
    console.log('Notification sent successfully to owner:', ownerId);
  } catch (error) {
    console.error('Error in notifyPropertyOwner:', error);
    throw error;
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    const notificationRef = doc(db, NOTIFICATIONS_COLLECTION, notificationId);
    await updateDoc(notificationRef, {
      read: true,
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

// Mark all notifications as read for a user
export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    const updatePromises = querySnapshot.docs.map(doc => 
      updateDoc(doc.ref, { read: true })
    );
    
    await Promise.all(updatePromises);
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};
