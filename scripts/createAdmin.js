// Script pour créer un compte administrateur
// Usage: node scripts/createAdmin.js

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// Configuration Firebase (copiée depuis votre config)
const firebaseConfig = {
  apiKey: "AIzaSyDNF_8rEbXbqWz8fGNrP7Mou8ZhZfqlbP8",
  authDomain: "appimo-9db38.firebaseapp.com",
  projectId: "appimo-9db38",
  storageBucket: "appimo-9db38.firebasestorage.app",
  messagingSenderId: "698316718959",
  appId: "1:698316718959:web:8c4bf2a3f0ff6de6b5569c"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Coordonnées de l'admin
const ADMIN_EMAIL = 'admin@appimo.com';
const ADMIN_PASSWORD = 'Admin123!';
const ADMIN_NAME = 'Administrateur';

async function createAdminUser() {
  try {
    console.log('🔄 Création du compte administrateur...');
    
    // Créer l'utilisateur dans Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      ADMIN_EMAIL,
      ADMIN_PASSWORD
    );
    
    const userId = userCredential.user.uid;
    console.log('✅ Utilisateur créé dans Firebase Auth:', userId);

    // Créer le document utilisateur dans Firestore avec isAdmin: true
    const adminUser = {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      isAdmin: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, 'users', userId), adminUser);
    console.log('✅ Document utilisateur créé dans Firestore');

    console.log('\n🎉 Compte administrateur créé avec succès!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:       ', ADMIN_EMAIL);
    console.log('🔑 Mot de passe:', ADMIN_PASSWORD);
    console.log('👤 Nom:         ', ADMIN_NAME);
    console.log('🔐 Admin:        true');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.error('❌ Erreur: Ce compte existe déjà!');
      console.log('\n📝 Pour mettre à jour un compte existant en admin:');
      console.log('   1. Allez sur Firebase Console');
      console.log('   2. Firestore Database > users');
      console.log('   3. Trouvez l\'utilisateur avec email:', ADMIN_EMAIL);
      console.log('   4. Ajoutez le champ: isAdmin = true');
      console.log('\n💡 Ou supprimez le compte existant et réexécutez ce script.\n');
    } else {
      console.error('❌ Erreur lors de la création:', error.message);
    }
    process.exit(1);
  }
}

createAdminUser();
