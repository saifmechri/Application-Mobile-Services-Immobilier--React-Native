# Configuration Cloudinary pour le stockage d'images

## Pourquoi Cloudinary ?

Firebase Storage nécessite un forfait payant. Cloudinary offre une **alternative gratuite** parfaite pour stocker les images de l'application.

### Plan Gratuit Cloudinary
- ✅ 25 GB de stockage
- ✅ 25 GB de bande passante par mois
- ✅ 25,000 transformations par mois
- ✅ Pas de carte bancaire requise

---

## Étapes de Configuration

### 1. Créer un compte Cloudinary

1. Allez sur **https://cloudinary.com**
2. Cliquez sur **"Sign Up for Free"**
3. Créez votre compte (email + mot de passe ou via Google/GitHub)

### 2. Récupérer les informations

Une fois connecté, depuis le **Dashboard** :

1. Notez votre **Cloud Name** (exemple: `dxy12abc`)
2. Cliquez sur **Settings** (roue dentée en haut à droite)
3. Allez dans **Upload** → **Upload Presets**
4. Créez un nouveau preset:
   - Cliquez sur **"Add upload preset"**
   - Mode: **Unsigned** (important!)
   - Donnez-lui un nom (exemple: `immo_app_preset`)
   - Cliquez sur **Save**
   - Notez le nom du preset

### 3. Configurer l'application

Ouvrez le fichier :
```
src/services/cloudinary/cloudinaryService.ts
```

Remplacez les valeurs par défaut :

```typescript
const CLOUDINARY_CLOUD_NAME = 'VOTRE_CLOUD_NAME'; // Ex: 'dxy12abc'
const CLOUDINARY_UPLOAD_PRESET = 'VOTRE_PRESET_NAME'; // Ex: 'immo_app_preset'
```

### 4. Tester

1. Redémarrez l'application web
2. Essayez de créer une nouvelle propriété avec des images
3. Les images seront maintenant uploadées sur Cloudinary!

---

## Vérifier que ça fonctionne

### Dans le Dashboard Cloudinary:
1. Allez dans **Media Library**
2. Vous devriez voir un dossier `immo-app`
3. Les images uploadées apparaîtront ici

### Dans l'application:
1. Les images uploadées auront une URL comme:
   ```
   https://res.cloudinary.com/VOTRE_CLOUD_NAME/image/upload/v1234567890/immo-app/xyz.jpg
   ```

---

## Avantages de Cloudinary

✨ **Gratuité**: Pas de frais pour les petits projets
📦 **Stockage organisé**: Les images sont dans le dossier `immo-app`
🚀 **CDN intégré**: Les images sont servies rapidement partout dans le monde
🖼️ **Transformations**: Possibilité de redimensionner automatiquement
🔒 **Sécurité**: URLs sécurisées HTTPS par défaut

---

## Support

En cas de problème:
1. Vérifiez que le **Cloud Name** et **Upload Preset** sont corrects
2. Vérifiez que le preset est bien en mode **"Unsigned"**
3. Consultez la documentation: https://cloudinary.com/documentation

---

## Configuration actuelle

L'application est déjà configurée pour utiliser Cloudinary. Il suffit de:
1. Remplacer les valeurs dans `cloudinaryService.ts`
2. Redémarrer l'app web
3. Tester l'upload d'images

**Note**: Les anciennes propriétés avec images de démonstration continueront de fonctionner.
