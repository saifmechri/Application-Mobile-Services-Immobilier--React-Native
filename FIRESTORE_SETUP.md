# Configuration Firestore pour le Chat

## Index Composites Requis

Pour que le chat fonctionne correctement, vous devez créer ces index dans Firestore:

### 1. Index pour les Messages
- Collection: `messages`
- Champs à indexer:
  - `conversationId` (Ascending)
  - `createdAt` (Ascending)

### 2. Index pour Messages Non Lus
- Collection: `messages`
- Champs à indexer:
  - `conversationId` (Ascending)
  - `senderId` (Ascending)
  - `read` (Ascending)

### 3. Index pour Conversations
- Collection: `conversations`
- Champs à indexer:
  - `participants` (Array-contains)
  - `lastMessageAt` (Descending)

---

## Comment créer les index

### Méthode 1: Automatique (Recommandé)
1. Testez l'application
2. Firestore détectera automatiquement les index manquants
3. Dans la console, vous verrez des erreurs avec des **liens directs**
4. Cliquez sur les liens pour créer automatiquement les index

### Méthode 2: Manuel
1. Allez sur: https://console.firebase.google.com/project/immo-app-3em/firestore/indexes
2. Cliquez sur **"Create Index"**
3. Pour l'index des messages:
   - Collection ID: `messages`
   - Ajoutez les champs:
     - Field: `conversationId`, Order: Ascending
     - Field: `createdAt`, Order: Ascending
   - Query scope: Collection
   - Cliquez **"Create Index"**

4. Répétez pour les autres index

---

## Structure des Collections

### Collection: `conversations`
```javascript
{
  id: "conversation_id",
  participants: ["user_id_1", "user_id_2"],
  propertyId: "property_id",
  lastMessage: "Dernier message...",
  lastMessageAt: Timestamp,
  createdAt: Timestamp
}
```

### Collection: `messages` (Collection principale)
```javascript
{
  id: "message_id",
  conversationId: "conversation_id",
  senderId: "user_id",
  text: "Message content",
  imageUrl: "url" (optional),
  createdAt: Timestamp,
  read: boolean
}
```

### Collection: `users`
```javascript
{
  id: "user_id",
  email: "user@example.com",
  name: "Nom Utilisateur",
  avatar: "url" (optional),
  phoneNumber: "phone" (optional),
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## Règles de Sécurité Firestore

Ajoutez ces règles dans Firestore Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Properties
    match /properties/{propertyId} {
      allow read: if true; // Public
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // Conversations
    match /conversations/{conversationId} {
      allow read: if request.auth != null && 
        request.auth.uid in resource.data.participants;
      allow create: if request.auth != null && 
        request.auth.uid in request.resource.data.participants;
      allow update: if request.auth != null && 
        request.auth.uid in resource.data.participants;
    }
    
    // Messages
    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.senderId;
      allow update: if request.auth != null;
    }
    
    // Favorites
    match /favorites/{userId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == userId;
    }
  }
}
```

---

## Vérification

Après avoir créé les index:
1. Attendez 2-3 minutes (création d'index)
2. Rechargez l'application
3. Testez l'envoi de messages entre deux comptes
4. Les messages devraient apparaître instantanément des deux côtés

## Dépannage

**Erreur: "The query requires an index"**
→ Cliquez sur le lien dans l'erreur de la console pour créer l'index automatiquement

**Messages n'apparaissent pas en temps réel**
→ Vérifiez que les index sont créés et actifs (status: Enabled)

**Erreur de permissions**
→ Vérifiez les règles de sécurité Firestore
