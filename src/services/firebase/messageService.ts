import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Conversation, Message } from '../../types';

const CONVERSATIONS_COLLECTION = 'conversations';
const MESSAGES_COLLECTION = 'messages'; // Top-level collection

// Create a new conversation
export const createConversation = async (
  participants: string[],
  propertyId?: string
): Promise<string> => {
  // Check if conversation already exists between these participants
  const existingConversation = await findConversation(participants, propertyId);
  if (existingConversation) {
    console.log('Using existing conversation:', existingConversation.id);
    return existingConversation.id;
  }

  // Sort participants for consistency
  const sortedParticipants = [...participants].sort();
  
  console.log('Creating new conversation for participants:', sortedParticipants);
  
  const docRef = await addDoc(collection(db, CONVERSATIONS_COLLECTION), {
    participants: sortedParticipants,
    propertyId: propertyId || null,
    lastMessage: '',
    lastMessageAt: Timestamp.now(),
    createdAt: Timestamp.now(),
  });

  console.log('Created conversation:', docRef.id);
  return docRef.id;
};

// Find existing conversation
const findConversation = async (
  participants: string[],
  propertyId?: string
): Promise<Conversation | null> => {
  // Sort participants to ensure consistent ordering
  const sortedParticipants = [...participants].sort();
  
  // Search using array-contains for each participant
  const q = query(
    collection(db, CONVERSATIONS_COLLECTION),
    where('participants', 'array-contains', participants[0])
  );

  const querySnapshot = await getDocs(q);
  
  // Filter results to find exact match with both participants
  for (const docSnapshot of querySnapshot.docs) {
    const data = docSnapshot.data();
    const docParticipants = [...data.participants].sort();
    
    // Check if participants match
    if (JSON.stringify(docParticipants) === JSON.stringify(sortedParticipants)) {
      // If propertyId is specified, check if it matches
      if (propertyId && data.propertyId !== propertyId) {
        continue;
      }
      
      return {
        id: docSnapshot.id,
        ...data,
        lastMessageAt: data.lastMessageAt?.toDate(),
        createdAt: data.createdAt?.toDate(),
      } as Conversation;
    }
  }

  return null;
};

// Get user conversations
export const getUserConversations = async (userId: string): Promise<Conversation[]> => {
  const q = query(
    collection(db, CONVERSATIONS_COLLECTION),
    where('participants', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc')
  );

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    lastMessageAt: doc.data().lastMessageAt?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
  } as Conversation));
};

// Send a message
export const sendMessage = async (
  conversationId: string,
  senderId: string,
  text: string,
  imageUrl?: string
): Promise<void> => {
  try {
    console.log('sendMessage called:', { conversationId, senderId, text });
    
    // Add message to top-level messages collection
    const messageData = {
      conversationId,
      senderId,
      text,
      imageUrl: imageUrl || null,
      createdAt: Timestamp.now(),
      read: false,
    };
    
    console.log('Adding message to Firestore:', messageData);
    const docRef = await addDoc(collection(db, MESSAGES_COLLECTION), messageData);
    console.log('Message added with ID:', docRef.id);

    // Update conversation's lastMessage and lastMessageAt
    const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
    await updateDoc(conversationRef, {
      lastMessage: text,
      lastMessageAt: Timestamp.now(),
    });
    console.log('Conversation updated');
  } catch (error: any) {
    console.error('Error in sendMessage:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    throw error;
  }
};

// Get messages for a conversation
export const getMessages = async (conversationId: string): Promise<Message[]> => {
  const q = query(
    collection(db, MESSAGES_COLLECTION),
    where('conversationId', '==', conversationId),
    orderBy('createdAt', 'asc')
  );

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
  } as Message));
};

// Subscribe to messages (real-time)
export const subscribeToMessages = (
  conversationId: string,
  callback: (messages: Message[]) => void
): (() => void) => {
  const q = query(
    collection(db, MESSAGES_COLLECTION),
    where('conversationId', '==', conversationId),
    orderBy('createdAt', 'asc')
  );

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const messages = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    } as Message));

    callback(messages);
  }, (error) => {
    console.error('Error in subscribeToMessages:', error);
  });

  return unsubscribe;
};

// Mark messages as read (simplified to avoid index requirements)
export const markMessagesAsRead = async (conversationId: string, userId: string): Promise<void> => {
  try {
    console.log('Marking messages as read for conversation:', conversationId, 'user:', userId);
    
    // Get all messages in this conversation
    const q = query(
      collection(db, MESSAGES_COLLECTION),
      where('conversationId', '==', conversationId)
    );

    const querySnapshot = await getDocs(q);
    console.log('Found', querySnapshot.size, 'messages in conversation');

    // Filter and update in memory
    const updatePromises = querySnapshot.docs
      .filter(doc => {
        const data = doc.data();
        // Only mark as read if: not sent by user AND currently unread
        return data.senderId !== userId && data.read === false;
      })
      .map(async (doc) => {
        try {
          console.log('Marking message as read:', doc.id);
          await updateDoc(doc.ref, { read: true });
        } catch (error) {
          console.error('Failed to mark message as read:', doc.id, error);
          // Don't throw, continue with other messages
        }
      });

    if (updatePromises.length > 0) {
      await Promise.all(updatePromises);
      console.log('Successfully processed', updatePromises.length, 'messages');
    } else {
      console.log('No unread messages to mark');
    }
  } catch (error) {
    console.error('Error in markMessagesAsRead:', error);
    // Don't throw - fail silently so it doesn't break the UI
  }
};

// Get unread messages count for user (ultra-simplified)
export const getUnreadMessagesCount = async (userId: string): Promise<number> => {
  try {
    // Get all conversations for this user first
    const conversations = await getUserConversations(userId);
    const conversationIds = conversations.map(c => c.id);
    
    if (conversationIds.length === 0) {
      return 0;
    }

    // Get all unread messages
    const q = query(
      collection(db, MESSAGES_COLLECTION),
      where('read', '==', false)
    );
    
    const snapshot = await getDocs(q);
    
    // Count messages that are:
    // 1. In user's conversations
    // 2. Not sent by the user
    let unreadCount = 0;
    snapshot.docs.forEach(doc => {
      const message = doc.data();
      if (conversationIds.includes(message.conversationId) && message.senderId !== userId) {
        unreadCount++;
      }
    });

    console.log(`Unread messages for ${userId}:`, unreadCount);
    return unreadCount;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};

// Subscribe to unread messages count (real-time) - Simplified version
export const subscribeToUnreadCount = (
  userId: string,
  callback: (count: number) => void
): (() => void) => {
  // Poll for unread count every 2 seconds (faster updates)
  const updateCount = async () => {
    try {
      const count = await getUnreadMessagesCount(userId);
      callback(count);
    } catch (error) {
      console.error('Error in subscribeToUnreadCount:', error);
      callback(0);
    }
  };

  // Initial count
  updateCount();

  // Set up polling - reduced to 2 seconds for faster notification updates
  const interval = setInterval(updateCount, 2000);

  // Return unsubscribe function
  return () => {
    clearInterval(interval);
  };
};
