# Appimo - Application Mobile Immobilière

Application mobile cross-platform développée avec React Native et Expo pour la recherche, consultation et publication d'annonces immobilières.

---
Niveau 1 : Context Diagram (Diagramme de Contexte)
![alt text](<WhatsApp Image 2025-12-03 à 20.03.30_e27acb92.jpg>)
Niveau 2 : Container Diagram (Diagramme de Conteneurs)
![alt text](<WhatsApp Image 2025-12-03 à 19.55.08_80d19cf3.jpg>)
Niveau 3 : Component Diagram (Diagramme de Composants)
![alt text](<WhatsApp Image 2025-12-03 à 19.59.32_a173e25e.jpg>)

![alt text](<WhatsApp Image 2025-12-03 à 20.11.47_fce291f2.jpg>)
Architecture Complète - Flux de Données
Diagramme  : Recherche + Favoris
![alt text](<WhatsApp Image 2025-12-03 à 20.14.14_290308cc.jpg>)
![alt text](<WhatsApp Image 2025-12-03 à 20.15.40_ada462f9.jpg>)
## 🚨 **IMPORTANT: Fixing Expo Go "Failed to download remote update" Error**

If you're experiencing this error, use one of these **3 working solutions**:

### ✅ **Solution 1: Run in Web Browser (Fastest for Testing)**

Open a **new PowerShell terminal** and run:
```powershell
cd D:\wahid-work\appimo
npx expo start --web
```

The app will open in your browser. You can test Firebase authentication, add properties, and all features work except camera/location.

### ✅ **Solution 2: Build APK Directly (No Expo Go Needed)**

1. **Connect your Android phone via USB**
2. **Enable USB Debugging**:
   - Go to Settings → About Phone
   - Tap "Build Number" 7 times
   - Go to Settings → Developer Options
   - Enable "USB Debugging"
3. **Run the build script**:
```powershell
cd D:\wahid-work\appimo
.\build-android.ps1
```

This creates a standalone APK and installs it directly on your device.

### ✅ **Solution 3: Interactive Quick Start Menu**

```powershell
cd D:\wahid-work\appimo
.\start-app.ps1
```

Choose from web, APK build, or Expo Go.

---

## 📱 **Why Expo Go Shows This Error**

The "IOException: Failed to download remote update" happens because:

1. ✅ **Package incompatibilities** - FIXED
2. ✅ **App configuration issues** - FIXED  
3. ❌ **Network/firewall restrictions** - Can't auto-fix (use tunnel or build APK)
4. ❌ **Outdated Expo Go app** - Update from Play Store

**We've removed the incompatible configurations**. If Expo Go still doesn't work, it's your network. Use web or APK build instead.

---

## 🚀 Fonctionnalités

- ✅ **Authentification** : Inscription et connexion via Firebase Authentication
- ✅ **Recherche de biens** : Filtres avancés (prix, localisation, type, surface, chambres)
- ✅ **Consultation de biens** : Photos, détails complets, localisation
- ✅ **Publication d'annonces** : Multi-étapes avec paiement intégré (Stripe)
- ✅ **Géolocalisation** : Cartes interactives avec marqueurs de propriétés
- ✅ **Favoris** : Sauvegarde de biens
- ✅ **Messagerie** : Communication en temps réel entre utilisateurs (Firebase Firestore)
- ✅ **Profil utilisateur** : Gestion du compte et des annonces

## 🛠️ Technologies

- **Frontend** : React Native + Expo
- **Backend** : Firebase (Authentication, Firestore, Storage)
- **Paiement** : Stripe
- **Maps** : React Native Maps
- **Navigation** : React Navigation v6
- **TypeScript** : Typage strict

## 📋 Prérequis

- Node.js (v16 ou supérieur)
- npm ou yarn
- Compte Firebase (gratuit)
- Compte Stripe (mode test gratuit)
- Expo CLI : `npm install -g expo-cli`
- Google Maps API Key (pour Android)

## 🔧 Installation

### 1. Cloner le projet

```bash
cd appimo
npm install
```

### 2. Configuration Firebase

1. Créer un projet sur [Firebase Console](https://console.firebase.google.com/)
2. Activer **Authentication** (Email/Password, Google, Facebook)
3. Créer une base de données **Firestore**
4. Activer **Storage**
5. Copier les clés de configuration Firebase

### 3. Configuration Stripe

1. Créer un compte sur [Stripe](https://stripe.com/)
2. Obtenir les clés de test (Publishable Key et Secret Key)
3. Configurer les webhooks (pour les Cloud Functions)

### 4. Variables d'environnement

Créer un fichier `.env` à la racine du projet (copier depuis `.env.example`) :

```env
# Firebase Configuration
FIREBASE_API_KEY=votre_api_key
FIREBASE_AUTH_DOMAIN=votre_projet.firebaseapp.com
FIREBASE_PROJECT_ID=votre_project_id
FIREBASE_STORAGE_BUCKET=votre_projet.appspot.com
FIREBASE_MESSAGING_SENDER_ID=votre_sender_id
FIREBASE_APP_ID=votre_app_id

# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_votre_cle_publique
STRIPE_SECRET_KEY=sk_test_votre_cle_secrete

# Google Maps API Key (pour Android)
GOOGLE_MAPS_API_KEY=votre_google_maps_api_key
```

### 5. Mettre à jour app.json

Remplacer `YOUR_GOOGLE_MAPS_API_KEY` dans `app.json` avec votre clé Google Maps.

### 6. Configuration Firestore

Créer les collections suivantes dans Firestore :
- `users`
- `properties`
- `favorites`
- `conversations`
- `transactions`

**Règles de sécurité Firestore** (à configurer) :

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
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Favorites
    match /favorites/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Conversations
    match /conversations/{conversationId} {
      allow read, write: if request.auth != null && request.auth.uid in resource.data.participants;
      
      match /messages/{messageId} {
        allow read, write: if request.auth != null;
      }
    }
    
    // Transactions
    match /transactions/{transactionId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

### 7. Firebase Cloud Functions (pour Stripe)

Les paiements Stripe nécessitent un backend sécurisé. Installer Firebase Functions :

```bash
npm install -g firebase-tools
firebase login
firebase init functions
```

Créer les fonctions dans `functions/src/index.ts` :

```typescript
import * as functions from 'firebase-functions';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export const createPaymentIntent = functions.https.onRequest(async (req, res) => {
  const { amount, currency, propertyId, userId } = req.body;

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      metadata: { propertyId, userId },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

Déployer les fonctions :

```bash
firebase deploy --only functions
```

Mettre à jour les URLs dans `src/services/stripe/paymentService.ts` avec vos URLs de Cloud Functions.

## 🚀 Lancement de l'application

### Mode développement

```bash
# Démarrer Expo
npm start

# Android
npm run android

# iOS (Mac seulement)
npm run ios

# Web
npm run web
```

### Scan du QR Code

1. Installer **Expo Go** sur votre téléphone
2. Scanner le QR code affiché dans le terminal
3. L'application se lance sur votre appareil

## 📱 Structure du projet

```
appimo/
├── src/
│   ├── components/          # Composants réutilisables
│   │   ├── common/          # Boutons, inputs, loading...
│   │   └── property/        # Composants spécifiques aux biens
│   ├── config/              # Configuration Firebase, Stripe
│   ├── context/             # Context API (AuthContext)
│   ├── navigation/          # Navigation React Navigation
│   ├── screens/             # Écrans de l'application
│   │   ├── auth/            # Login, Register
│   │   ├── properties/      # Home, Search, Add, Detail
│   │   ├── chat/            # Messages, Conversations
│   │   └── profile/         # Profil, Favoris
│   ├── services/            # Services Firebase & Stripe
│   │   ├── firebase/        # CRUD Firestore, Storage
│   │   └── stripe/          # Paiements
│   ├── types/               # Types TypeScript
│   └── utils/               # Utilitaires
├── App.tsx                  # Point d'entrée
├── app.json                 # Configuration Expo
├── package.json
└── tsconfig.json
```

## 💰 Tarification des annonces

- **Basic** : 5€ - Annonce visible 7 jours
- **Standard** : 10€ - Annonce visible 30 jours
- **Premium** : 20€ - Annonce vedette 30 jours + mise en avant

## 📝 À faire (Prochaines étapes)

- [ ] Implémenter la messagerie complète avec temps réel
- [ ] Ajouter la géolocalisation automatique (Geocoding API)
- [ ] Intégrer les notifications push
- [ ] Améliorer la recherche par carte avec clusters
- [ ] Ajouter l'authentification Google et Facebook
- [ ] Implémenter les avis et notes
- [ ] Ajouter un système de signalement
- [ ] Créer un tableau de bord d'administration

## 🐛 Dépannage

### Erreur Firebase

- Vérifier que toutes les clés Firebase sont correctement configurées
- S'assurer que les services Firebase (Auth, Firestore, Storage) sont activés

### Erreur Stripe

- Utiliser les clés de test, pas les clés de production
- Vérifier que les Cloud Functions sont déployées

### Erreur Google Maps

- Activer l'API Google Maps dans Google Cloud Console
- Vérifier que la clé API est correctement configurée dans `app.json`

## 📄 Licence

Ce projet est sous licence MIT.

## 👥 Contributeurs

Développé pour le projet Appimo - Application Mobile Services Immobilier

## 📞 Support

Pour toute question, créer une issue sur GitHub ou contacter l'équipe de développement.
