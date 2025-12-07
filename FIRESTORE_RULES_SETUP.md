# 🔐 IMPORTANT: Configuration des Règles Firestore

## ⚠️ Problème Actuel
Les messages ne sont pas sauvegardés dans Firestore car les **règles de sécurité** bloquent l'écriture.

## ✅ Solution: Appliquer les Règles

### Méthode 1: Via la Console Firebase (Recommandé)

1. **Allez sur**: https://console.firebase.google.com/project/immo-app-3em/firestore/rules

2. **Remplacez** tout le contenu par celui du fichier `firestore.rules` (à la racine du projet)

3. **Publiez** les règles en cliquant sur **"Publier"**

### Méthode 2: Règles en Mode Test (Temporaire)

Si vous voulez tester rapidement (⚠️ NON RECOMMANDÉ en production):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 🧪 Vérification

Après avoir appliqué les règles:

1. **Rechargez** votre application web (Ctrl+R)
2. **Ouvrez** la console du navigateur (F12)
3. **Envoyez** un message
4. **Vérifiez** les logs:
   - Vous devriez voir "Message added with ID: xxx"
   - Pas d'erreur "permission-denied"

5. **Exécutez** le script de vérification:
   ```bash
   node scripts/checkFirestore.js
   ```
   - Vous devriez maintenant voir des messages!

## 📝 Règles Appliquées

Les nouvelles règles permettent:

✅ **Users**: Lecture publique (auth), écriture propre profil
✅ **Properties**: Lecture publique, écriture par propriétaire
✅ **Conversations**: Lecture/écriture par participants
✅ **Messages**: Lecture (auth), création par expéditeur
✅ **Favorites**: Lecture/écriture par propriétaire

## 🔍 Dépannage

### Erreur: "Missing or insufficient permissions"
→ Les règles ne sont pas encore appliquées. Attendez 1-2 minutes après publication.

### Erreur: "PERMISSION_DENIED"
→ Vérifiez que l'utilisateur est bien authentifié (`request.auth != null`)

### Messages toujours à 0
→ Vérifiez dans Firebase Console > Firestore > Rules que les règles sont publiées

## 🚀 Après Configuration

Une fois les règles appliquées:
1. Les messages s'enregistreront dans Firestore
2. La synchronisation temps réel fonctionnera
3. Les deux utilisateurs verront les messages instantanément
