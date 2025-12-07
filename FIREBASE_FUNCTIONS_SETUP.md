# Configuration Firebase Cloud Functions pour Stripe

Ce guide explique comment configurer Firebase Cloud Functions pour gérer les paiements Stripe de manière sécurisée.

## Installation

### 1. Installer Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Se connecter à Firebase

```bash
firebase login
```

### 3. Initialiser Firebase dans le projet

```bash
cd appimo
firebase init
```

Sélectionner :
- ✅ Functions
- ✅ Firestore
- ✅ Storage

Choisir TypeScript et installer les dépendances.

### 4. Structure des fonctions

```
appimo/
├── functions/
│   ├── src/
│   │   ├── index.ts
│   │   └── payments/
│   │       ├── createPaymentIntent.ts
│   │       ├── confirmPayment.ts
│   │       └── webhooks.ts
│   ├── package.json
│   └── tsconfig.json
```

## Code des Cloud Functions

### functions/src/index.ts

\`\`\`typescript
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Stripe from 'stripe';

admin.initializeApp();

const stripe = new Stripe(functions.config().stripe.secret_key, {
  apiVersion: '2023-10-16',
});

// Créer un Payment Intent
export const createPaymentIntent = functions.https.onCall(async (data, context) => {
  // Vérifier l'authentification
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { amount, currency, propertyId, listingType } = data;

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      metadata: {
        propertyId,
        userId: context.auth.uid,
        listingType,
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  } catch (error: any) {
    console.error('Error creating payment intent:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Confirmer le paiement
export const confirmPayment = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { paymentIntentId } = data;

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      // Enregistrer la transaction dans Firestore
      await admin.firestore().collection('transactions').add({
        userId: context.auth.uid,
        propertyId: paymentIntent.metadata.propertyId,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'success',
        stripePaymentIntentId: paymentIntentId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { success: true, status: paymentIntent.status };
    }

    return { success: false, status: paymentIntent.status };
  } catch (error: any) {
    console.error('Error confirming payment:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Webhook Stripe pour les événements de paiement
export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = functions.config().stripe.webhook_secret;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message);
    return res.status(400).send(\`Webhook Error: \${error.message}\`);
  }

  // Gérer les événements
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log('Payment succeeded:', paymentIntent.id);
      
      // Mettre à jour le statut de la transaction
      const transactionQuery = await admin.firestore()
        .collection('transactions')
        .where('stripePaymentIntentId', '==', paymentIntent.id)
        .limit(1)
        .get();

      if (!transactionQuery.empty) {
        await transactionQuery.docs[0].ref.update({
          status: 'success',
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object as Stripe.PaymentIntent;
      console.log('Payment failed:', failedPayment.id);
      
      // Mettre à jour le statut
      const failedQuery = await admin.firestore()
        .collection('transactions')
        .where('stripePaymentIntentId', '==', failedPayment.id)
        .limit(1)
        .get();

      if (!failedQuery.empty) {
        await failedQuery.docs[0].ref.update({
          status: 'failed',
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      break;

    default:
      console.log(\`Unhandled event type: \${event.type}\`);
  }

  res.json({ received: true });
});

// Fonction pour nettoyer les anciennes annonces expirées
export const cleanupExpiredListings = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async (context) => {
    const now = admin.firestore.Timestamp.now();
    const sevenDaysAgo = new Date(now.toDate().getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.toDate().getTime() - 30 * 24 * 60 * 60 * 1000);

    // Nettoyer les annonces basic (7 jours)
    const basicExpired = await admin.firestore()
      .collection('properties')
      .where('listingType', '==', 'basic')
      .where('createdAt', '<', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
      .get();

    // Nettoyer les annonces standard et premium (30 jours)
    const otherExpired = await admin.firestore()
      .collection('properties')
      .where('listingType', 'in', ['standard', 'premium'])
      .where('createdAt', '<', admin.firestore.Timestamp.fromDate(thirtyDaysAgo))
      .get();

    const batch = admin.firestore().batch();

    [...basicExpired.docs, ...otherExpired.docs].forEach((doc) => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    console.log(\`Cleaned up \${basicExpired.size + otherExpired.size} expired listings\`);

    return null;
  });
\`\`\`

## Configuration

### 1. Installer les dépendances

\`\`\`bash
cd functions
npm install stripe firebase-admin firebase-functions
\`\`\`

### 2. Configurer les variables d'environnement

\`\`\`bash
firebase functions:config:set stripe.secret_key="sk_test_votre_cle_secrete"
firebase functions:config:set stripe.webhook_secret="whsec_votre_webhook_secret"
\`\`\`

### 3. Déployer les fonctions

\`\`\`bash
firebase deploy --only functions
\`\`\`

## Mise à jour du client

Dans \`src/services/stripe/paymentService.ts\`, remplacer les URLs par vos URLs de fonctions :

\`\`\`typescript
// Exemple d'URL de fonction
const cloudFunctionUrl = 'https://us-central1-votre-projet.cloudfunctions.net/createPaymentIntent';
\`\`\`

## Configuration des webhooks Stripe

1. Aller sur [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Cliquer sur "Add endpoint"
3. Entrer l'URL : \`https://us-central1-votre-projet.cloudfunctions.net/stripeWebhook\`
4. Sélectionner les événements :
   - \`payment_intent.succeeded\`
   - \`payment_intent.payment_failed\`
5. Copier le webhook secret et le configurer :

\`\`\`bash
firebase functions:config:set stripe.webhook_secret="whsec_xxx"
\`\`\`

## Test en local

\`\`\`bash
cd functions
npm run serve
\`\`\`

Les fonctions seront disponibles sur \`http://localhost:5001\`

## Logs et monitoring

Voir les logs des fonctions :

\`\`\`bash
firebase functions:log
\`\`\`

Ou dans la [Console Firebase](https://console.firebase.google.com/) > Functions > Logs

## Coûts

Firebase Functions offre un quota gratuit :
- 2 millions d'invocations par mois
- 400 000 GB-secondes, 200 000 GHz-secondes de temps de calcul

Au-delà, facturation selon l'utilisation. Voir [Tarification Firebase](https://firebase.google.com/pricing)

## Sécurité

- ✅ Les clés Stripe ne sont jamais exposées côté client
- ✅ Vérification de l'authentification pour toutes les fonctions
- ✅ Validation des webhooks avec signature Stripe
- ✅ Enregistrement des transactions dans Firestore
