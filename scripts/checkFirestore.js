// Test script to verify Firestore messages structure
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, where } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyD_0c0d44A1QmV1hCNrISEzggV6iv0Cbo4",
  authDomain: "immo-app-3em.firebaseapp.com",
  projectId: "immo-app-3em",
  storageBucket: "immo-app-3em.firebasestorage.app",
  messagingSenderId: "516423305232",
  appId: "1:516423305232:android:cab1da0b245f0f448b6295",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkFirestoreStructure() {
  console.log('\n=== Vérification Structure Firestore ===\n');

  try {
    // Check conversations
    console.log('1. Conversations:');
    const conversationsSnapshot = await getDocs(collection(db, 'conversations'));
    console.log(`   Trouvé ${conversationsSnapshot.size} conversation(s)`);
    
    conversationsSnapshot.forEach(doc => {
      const data = doc.data();
      console.log(`   - ID: ${doc.id}`);
      console.log(`     Participants: ${JSON.stringify(data.participants)}`);
      console.log(`     PropertyId: ${data.propertyId || 'N/A'}`);
      console.log(`     Last message: ${data.lastMessage || 'N/A'}`);
      console.log('');
    });

    // Check messages
    console.log('\n2. Messages:');
    const messagesSnapshot = await getDocs(collection(db, 'messages'));
    console.log(`   Trouvé ${messagesSnapshot.size} message(s)`);
    
    const messagesByConversation = {};
    messagesSnapshot.forEach(doc => {
      const data = doc.data();
      const convId = data.conversationId;
      if (!messagesByConversation[convId]) {
        messagesByConversation[convId] = [];
      }
      messagesByConversation[convId].push({
        id: doc.id,
        text: data.text,
        senderId: data.senderId,
        createdAt: data.createdAt?.toDate()
      });
    });

    Object.entries(messagesByConversation).forEach(([convId, messages]) => {
      console.log(`\n   Conversation: ${convId}`);
      messages.forEach(msg => {
        console.log(`     - [${msg.senderId}] ${msg.text}`);
        console.log(`       Time: ${msg.createdAt}`);
      });
    });

    // Check users
    console.log('\n3. Users:');
    const usersSnapshot = await getDocs(collection(db, 'users'));
    console.log(`   Trouvé ${usersSnapshot.size} utilisateur(s)`);
    
    usersSnapshot.forEach(doc => {
      const data = doc.data();
      console.log(`   - ${data.name} (${doc.id})`);
      console.log(`     Email: ${data.email}`);
    });

    console.log('\n=== Vérification Terminée ===\n');

  } catch (error) {
    console.error('Erreur:', error);
  }

  process.exit(0);
}

checkFirestoreStructure();
