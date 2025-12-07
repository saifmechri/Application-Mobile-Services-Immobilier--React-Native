# Configuration Firebase pour votre projet

## Informations du projet Firebase

**ID du projet**: `immo-app-3em`
**Numéro du projet**: `516423305232`
**Email**: `ademjendoubi21@gmail.com`

## Application Android configurée ✅

- **Package name**: `com.immoapp`
- **App ID**: `1:516423305232:android:cab1da0b245f0f448b6295`

---

## ⚠️ ÉTAPES IMPORTANTES À SUIVRE

### 1. Télécharger le fichier google-services.json

1. Aller sur [Firebase Console](https://console.firebase.google.com/)
2. Sélectionner le projet `immo-app-3em`
3. Aller dans **Paramètres du projet** (icône engrenage)
4. Faire défiler jusqu'à "Vos applications"
5. Trouver l'application Android `com.immoapp`
6. Cliquer sur **"google-services.json"** pour télécharger le fichier
7. **Copier ce fichier à la racine du projet** : `d:\wahid-work\appimo\google-services.json`

### 2. Obtenir la configuration Web Firebase

Sur la même page Firebase Console :

1. Dans "Vos applications", cliquer sur l'icône **Web** `</>`
2. Si aucune app Web n'existe, en créer une :
   - Nom de l'app : "Appimo Web"
   - Cliquer sur "Enregistrer l'app"
3. **Copier les valeurs suivantes** de `firebaseConfig` :

```javascript
const firebaseConfig = {
  apiKey: "...",              // À COPIER
  authDomain: "...",          // À COPIER
  projectId: "immo-app-3em",  // ✅ Déjà connu
  storageBucket: "...",       // À COPIER
  messagingSenderId: "516423305232",  // ✅ Déjà connu
  appId: "..."                // À COPIER
};
```

### 3. Activer les services Firebase

#### A. Authentication
1. Menu latéral > **Authentication**
2. Cliquer sur **"Commencer"**
3. Activer **"E-mail/Mot de passe"**
4. Enregistrer

#### B. Firestore Database
1. Menu latéral > **Firestore Database**
2. Cliquer sur **"Créer une base de données"**
3. Choisir **"Commencer en mode test"** (pour le développement)
4. Localisation : **europe-west** (ou la plus proche)
5. Activer

#### C. Storage
1. Menu latéral > **Storage**
2. Cliquer sur **"Commencer"**
3. Choisir **"Commencer en mode test"**
4. Terminer

---

## 📝 Après avoir obtenu les clés

### Créer le fichier .env

Créer un fichier `.env` à la racine avec ce contenu :

```env
# Firebase Configuration
FIREBASE_API_KEY=votre_api_key_ici
FIREBASE_AUTH_DOMAIN=immo-app-3em.firebaseapp.com
FIREBASE_PROJECT_ID=immo-app-3em
FIREBASE_STORAGE_BUCKET=immo-app-3em.appspot.com
FIREBASE_MESSAGING_SENDER_ID=516423305232
FIREBASE_APP_ID=votre_app_id_ici

# Stripe Configuration (à obtenir sur stripe.com)
STRIPE_PUBLISHABLE_KEY=pk_test_votre_cle_publique
STRIPE_SECRET_KEY=sk_test_votre_cle_secrete

# Google Maps API Key (optionnel)
GOOGLE_MAPS_API_KEY=votre_google_maps_api_key
```

### Mettre à jour src/config/firebase.ts

Remplacer le fichier avec vos vraies valeurs :

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "immo-app-3em.firebaseapp.com",
  projectId: "immo-app-3em",
  storageBucket: "immo-app-3em.appspot.com",
  messagingSenderId: "516423305232",
  appId: "VOTRE_APP_ID",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
```

---

## ✅ Liste de vérification

- [ ] Télécharger `google-services.json` et le placer à la racine du projet
- [ ] Créer/Activer une application Web dans Firebase
- [ ] Copier les clés de configuration Web
- [ ] Activer Authentication (Email/Password)
- [ ] Activer Firestore Database (mode test)
- [ ] Activer Storage (mode test)
- [ ] Créer le fichier `.env` avec les clés
- [ ] Mettre à jour `src/config/firebase.ts`

---

## 🚀 Une fois configuré

Lancer l'application :

```bash
npm start
```

Puis tester :
1. Inscription d'un nouvel utilisateur
2. Connexion
3. Navigation dans l'app

---

## 📞 Besoin d'aide ?

Si vous avez besoin d'aide pour obtenir ces informations, partagez-les moi et je mettrai à jour les fichiers automatiquement !

**Format attendu :**
```
apiKey: "..."
authDomain: "..."
storageBucket: "..."
appId: "..."
```
