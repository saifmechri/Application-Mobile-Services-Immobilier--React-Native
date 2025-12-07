# 🚀 Guide de Démarrage Rapide - Appimo

## ⚡ Démarrage en 5 minutes

### Étape 1: Créer un projet Firebase (2 min)

1. Aller sur https://console.firebase.google.com/
2. Cliquer sur "Ajouter un projet"
3. Nom du projet: "Appimo" (ou autre)
4. Désactiver Google Analytics (optionnel)
5. Créer le projet

### Étape 2: Activer les services Firebase (2 min)

#### A. Authentication
1. Dans le menu latéral > "Authentication"
2. Cliquer sur "Commencer"
3. Activer "Email/Password"
4. Enregistrer

#### B. Firestore Database
1. Dans le menu latéral > "Firestore Database"
2. Cliquer sur "Créer une base de données"
3. Choisir "Commencer en mode test" (pour le développement)
4. Choisir une localisation (par exemple: europe-west1)
5. Activer

#### C. Storage
1. Dans le menu latéral > "Storage"
2. Cliquer sur "Commencer"
3. Choisir "Commencer en mode test"
4. Terminer

### Étape 3: Obtenir les clés Firebase (1 min)

1. Aller dans Paramètres du projet (icône engrenage en haut à gauche)
2. Faire défiler vers le bas jusqu'à "Vos applications"
3. Cliquer sur l'icône Web "</>"
4. Nom de l'app: "Appimo Web"
5. Enregistrer l'app
6. **Copier toutes les valeurs de `firebaseConfig`**

### Étape 4: Créer un compte Stripe (2 min)

1. Aller sur https://stripe.com/
2. Créer un compte (gratuit en mode test)
3. Activer le mode TEST (switch en haut à droite)
4. Aller dans Développeurs > Clés API
5. **Copier la clé publique** (commence par `pk_test_`)
6. **Copier la clé secrète** (commence par `sk_test_`)

### Étape 5: Configurer l'application (2 min)

1. Créer un fichier `.env` à la racine du projet:

```bash
# Dans le terminal (PowerShell)
cd d:\wahid-work\appimo
Copy-Item .env.example .env
notepad .env
```

2. Remplir le fichier `.env` avec vos clés:

```env
# Firebase (remplacer avec vos valeurs)
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=appimo-xxxxx.firebaseapp.com
FIREBASE_PROJECT_ID=appimo-xxxxx
FIREBASE_STORAGE_BUCKET=appimo-xxxxx.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:xxxxx

# Stripe (remplacer avec vos clés de TEST)
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx

# Google Maps (optionnel pour l'instant)
GOOGLE_MAPS_API_KEY=AIzaSy...
```

3. Sauvegarder et fermer

### Étape 6: Mettre à jour les fichiers de config

#### A. src/config/firebase.ts

Ouvrir le fichier et remplacer les valeurs par les vôtres:

```typescript
const firebaseConfig = {
  apiKey: "AIzaSy...",  // Votre clé
  authDomain: "appimo-xxxxx.firebaseapp.com",  // Votre domaine
  projectId: "appimo-xxxxx",  // Votre ID
  storageBucket: "appimo-xxxxx.appspot.com",  // Votre bucket
  messagingSenderId: "123456789",  // Votre sender ID
  appId: "1:123456789:web:xxxxx",  // Votre app ID
};
```

#### B. src/config/stripe.ts

Remplacer la clé Stripe:

```typescript
export const STRIPE_CONFIG = {
  publishableKey: 'pk_test_xxxxx',  // Votre clé publique Stripe
  // ...
};
```

### Étape 7: Lancer l'application 🎉

```bash
npm start
```

L'application va se lancer dans Expo. Vous pouvez:

- **Sur téléphone**: Installer "Expo Go" et scanner le QR code
- **Sur Android**: Appuyer sur `a` (nécessite Android Studio)
- **Sur iOS**: Appuyer sur `i` (nécessite Mac + Xcode)
- **Sur Web**: Appuyer sur `w`

---

## ✅ Test de l'application

### 1. Créer un compte
- Ouvrir l'app
- Cliquer sur "S'inscrire"
- Remplir: Nom, Email, Mot de passe
- Créer le compte

### 2. Consulter les biens
- L'écran d'accueil affiche les biens (vide au début)
- Utiliser la recherche avec filtres

### 3. Ajouter un bien (IMPORTANT: nécessite Firebase Cloud Functions)
- Cliquer sur l'onglet "+"
- Remplir les détails
- Ajouter des photos
- **Note**: Le paiement ne fonctionnera pas sans Cloud Functions

---

## 🚨 Problèmes courants

### Erreur "Firebase: Error (auth/invalid-api-key)"
➡️ Vérifier que les clés Firebase dans `src/config/firebase.ts` sont correctes

### Erreur Stripe
➡️ Vérifier que vous utilisez les clés de TEST (pk_test_ et sk_test_)

### L'app ne se lance pas
```bash
# Nettoyer le cache
npx expo start -c
```

### TypeScript errors
➡️ Normal au premier lancement, ils disparaîtront après compilation

---

## 📝 Prochaines étapes

1. **Tester l'inscription/connexion** ✅
2. **Ajouter des données de test** dans Firestore
3. **Configurer Firebase Cloud Functions** pour les paiements (voir FIREBASE_FUNCTIONS_SETUP.md)
4. **Personnaliser le design** selon vos besoins
5. **Implémenter la messagerie** complète

---

## 💡 Astuces

### Ajouter des données de test dans Firestore

1. Aller dans Firebase Console > Firestore Database
2. Créer une collection "properties"
3. Ajouter un document avec ces champs:

```json
{
  "title": "Belle maison avec jardin",
  "description": "Magnifique propriété...",
  "price": 250000,
  "surface": 120,
  "bedrooms": 3,
  "bathrooms": 2,
  "type": "house",
  "status": "for_sale",
  "userId": "votre_user_id",
  "featured": false,
  "images": [
    "https://images.unsplash.com/photo-1568605114967-8130f3a36994"
  ],
  "location": {
    "address": "123 Rue de la Paix",
    "city": "Paris",
    "region": "Île-de-France",
    "country": "France",
    "latitude": 48.8566,
    "longitude": 2.3522
  },
  "createdAt": "2024-12-01T10:00:00.000Z",
  "updatedAt": "2024-12-01T10:00:00.000Z"
}
```

### Règles de sécurité Firestore (mode production)

Une fois les tests terminés, activer ces règles:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /properties/{propertyId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    match /favorites/{userId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == userId;
    }
  }
}
```

---

## 📞 Besoin d'aide ?

- Consulter le README.md complet
- Vérifier les logs: Ouvrir le terminal Expo et appuyer sur `Ctrl+J`
- Vérifier Firebase Console > Authentication pour voir les utilisateurs
- Vérifier Firebase Console > Firestore pour voir les données

---

**🎉 Vous êtes prêt à développer votre application immobilière !**
