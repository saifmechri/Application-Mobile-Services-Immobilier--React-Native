import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';
import { PropertyType, PropertyStatus, PropertyApprovalStatus } from '../src/types';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD_0c0d44A1QmV1hCNrISEzggV6iv0Cbo4",
  authDomain: "immo-app-3em.firebaseapp.com",
  projectId: "immo-app-3em",
  storageBucket: "immo-app-3em.firebasestorage.app",
  messagingSenderId: "516423305232",
  appId: "1:516423305232:android:cab1da0b245f0f448b6295",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Sample properties data
const properties = [
  {
    userId: 'demo-user-1',
    ownerName: 'Jean Dupont',
    title: 'Magnifique appartement moderne en centre-ville',
    description: 'Superbe appartement de 85m² situé au cœur de Paris, avec balcon et vue dégagée. Proche de tous commerces et transports.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 450000,
    surface: 85,
    bedrooms: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
    ],
    location: {
      address: '12 Rue de Rivoli',
      city: 'Paris',
      region: 'Île-de-France',
      country: 'France',
      latitude: 48.8566,
      longitude: 2.3522,
    },
    featured: true,
  },
  {
    userId: 'demo-user-2',
    ownerName: 'Marie Martin',
    title: 'Villa luxueuse avec piscine',
    description: 'Magnifique villa de 200m² avec piscine chauffée, jardin arboré de 500m² et garage double. Quartier calme et résidentiel.',
    type: PropertyType.VILLA,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 890000,
    surface: 200,
    bedrooms: 5,
    bathrooms: 3,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
    ],
    location: {
      address: '45 Avenue des Palmiers',
      city: 'Nice',
      region: 'Provence-Alpes-Côte d\'Azur',
      country: 'France',
      latitude: 43.7102,
      longitude: 7.2620,
    },
    featured: true,
  },
  {
    userId: 'demo-user-3',
    ownerName: 'Pierre Bernard',
    title: 'Charmante maison de ville rénovée',
    description: 'Belle maison de 120m² entièrement rénovée avec goût. 4 chambres, jardin clos, proche écoles et commerces.',
    type: PropertyType.HOUSE,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 320000,
    surface: 120,
    bedrooms: 4,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800',
    ],
    location: {
      address: '8 Rue du Commerce',
      city: 'Lyon',
      region: 'Auvergne-Rhône-Alpes',
      country: 'France',
      latitude: 45.7640,
      longitude: 4.8357,
    },
    featured: false,
  },
  {
    userId: 'demo-user-4',
    ownerName: 'Sophie Laurent',
    title: 'Studio cosy proche université',
    description: 'Studio de 25m² idéalement situé près du campus universitaire. Parfait pour étudiant. Cuisine équipée.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_RENT,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 650,
    priceUnit: 'month',
    surface: 25,
    bedrooms: 1,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
    ],
    location: {
      address: '15 Boulevard Saint-Michel',
      city: 'Toulouse',
      region: 'Occitanie',
      country: 'France',
      latitude: 43.6047,
      longitude: 1.4442,
    },
    featured: false,
  },
  {
    userId: 'demo-user-5',
    ownerName: 'Thomas Petit',
    title: 'Terrain constructible avec vue mer',
    description: 'Magnifique terrain de 800m² constructible avec vue panoramique sur la mer. Viabilisé, proche commodités.',
    type: PropertyType.LAND,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 180000,
    surface: 800,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    ],
    location: {
      address: 'Chemin des Crêtes',
      city: 'Marseille',
      region: 'Provence-Alpes-Côte d\'Azur',
      country: 'France',
      latitude: 43.2965,
      longitude: 5.3698,
    },
    featured: false,
  },
  {
    userId: 'demo-user-6',
    ownerName: 'Claire Dubois',
    title: 'Bureau moderne en centre d\'affaires',
    description: 'Espace de bureau de 60m² dans un immeuble moderne. Climatisé, fibre optique, parking privé.',
    type: PropertyType.OFFICE,
    status: PropertyStatus.FOR_RENT,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 1200,
    priceUnit: 'month',
    surface: 60,
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    ],
    location: {
      address: '30 Rue Lafayette',
      city: 'Paris',
      region: 'Île-de-France',
      country: 'France',
      latitude: 48.8738,
      longitude: 2.3310,
    },
    featured: false,
  },
  {
    userId: 'demo-user-7',
    ownerName: 'Michel Rousseau',
    title: 'Boutique en pied d\'immeuble',
    description: 'Local commercial de 45m² idéalement situé dans rue commerçante. Vitrine, arrière-boutique, sanitaires.',
    type: PropertyType.SHOP,
    status: PropertyStatus.FOR_RENT,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 1800,
    priceUnit: 'month',
    surface: 45,
    images: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
    ],
    location: {
      address: '22 Rue du Faubourg Saint-Antoine',
      city: 'Paris',
      region: 'Île-de-France',
      country: 'France',
      latitude: 48.8530,
      longitude: 2.3712,
    },
    featured: false,
  },
  {
    userId: 'demo-user-8',
    ownerName: 'Isabelle Moreau',
    title: 'Appartement avec terrasse vue Seine',
    description: 'Superbe T3 de 75m² avec terrasse de 20m² et vue imprenable sur la Seine. Parking inclus.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 520000,
    surface: 75,
    bedrooms: 2,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
    ],
    location: {
      address: '7 Quai de la Tournelle',
      city: 'Paris',
      region: 'Île-de-France',
      country: 'France',
      latitude: 48.8507,
      longitude: 2.3542,
    },
    featured: true,
  },
  {
    userId: 'demo-user-9',
    ownerName: 'Laurent Simon',
    title: 'Maison contemporaine avec jardin',
    description: 'Belle maison de 150m² sur deux niveaux avec jardin paysager de 300m². Cuisine ouverte, garage.',
    type: PropertyType.HOUSE,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 485000,
    surface: 150,
    bedrooms: 4,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
    ],
    location: {
      address: '18 Allée des Roses',
      city: 'Bordeaux',
      region: 'Nouvelle-Aquitaine',
      country: 'France',
      latitude: 44.8378,
      longitude: -0.5792,
    },
    featured: false,
  },
  {
    userId: 'demo-user-10',
    ownerName: 'Nathalie Leroy',
    title: 'Loft industriel rénové',
    description: 'Magnifique loft de 110m² dans ancienne usine réhabilitée. Hauteur sous plafond 4m, poutres apparentes.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_RENT,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 1500,
    priceUnit: 'month',
    surface: 110,
    bedrooms: 2,
    bathrooms: 1,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
    ],
    location: {
      address: '42 Rue des Ateliers',
      city: 'Lyon',
      region: 'Auvergne-Rhône-Alpes',
      country: 'France',
      latitude: 45.7578,
      longitude: 4.8320,
    },
    featured: false,
  },
  {
    userId: 'demo-user-11',
    ownerName: 'François Girard',
    title: 'Villa d\'architecte vue panoramique',
    description: 'Villa contemporaine de 250m² avec piscine à débordement. Design unique, domotique, vue à 180°.',
    type: PropertyType.VILLA,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 1250000,
    surface: 250,
    bedrooms: 6,
    bathrooms: 4,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    ],
    location: {
      address: '5 Route des Collines',
      city: 'Cannes',
      region: 'Provence-Alpes-Côte d\'Azur',
      country: 'France',
      latitude: 43.5528,
      longitude: 7.0174,
    },
    featured: true,
  },
  {
    userId: 'demo-user-12',
    ownerName: 'Valérie Bonnet',
    title: 'Duplex lumineux avec parking',
    description: 'Beau duplex de 95m² traversant avec balcon. Cuisine équipée, dressing, cave et parking inclus.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 380000,
    surface: 95,
    bedrooms: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
    ],
    location: {
      address: '33 Avenue Jean Jaurès',
      city: 'Nantes',
      region: 'Pays de la Loire',
      country: 'France',
      latitude: 47.2184,
      longitude: -1.5536,
    },
    featured: false,
  },
  {
    userId: 'demo-user-13',
    ownerName: 'Olivier Blanc',
    title: 'Maison de campagne avec dépendances',
    description: 'Charmante maison en pierre de 140m² avec grange aménageable, sur terrain de 2000m².',
    type: PropertyType.HOUSE,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 295000,
    surface: 140,
    bedrooms: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800',
    ],
    location: {
      address: 'Chemin du Vieux Moulin',
      city: 'Annecy',
      region: 'Auvergne-Rhône-Alpes',
      country: 'France',
      latitude: 45.8992,
      longitude: 6.1294,
    },
    featured: false,
  },
  {
    userId: 'demo-user-14',
    ownerName: 'Caroline André',
    title: 'Penthouse avec terrasse privative',
    description: 'Exceptionnel penthouse de 130m² avec terrasse de 50m². Vue dégagée, prestations haut de gamme.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_SALE,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 780000,
    surface: 130,
    bedrooms: 4,
    bathrooms: 3,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    ],
    location: {
      address: '10 Boulevard de la Croisette',
      city: 'Nice',
      region: 'Provence-Alpes-Côte d\'Azur',
      country: 'France',
      latitude: 43.6951,
      longitude: 7.2656,
    },
    featured: true,
  },
  {
    userId: 'demo-user-15',
    ownerName: 'Stéphane Mercier',
    title: 'Appartement familial quartier calme',
    description: 'Grand T4 de 90m² dans résidence sécurisée. Balcon, cave, proche écoles et transports.',
    type: PropertyType.APARTMENT,
    status: PropertyStatus.FOR_RENT,
    approvalStatus: PropertyApprovalStatus.PENDING,
    price: 1250,
    priceUnit: 'month',
    surface: 90,
    bedrooms: 3,
    bathrooms: 2,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
    ],
    location: {
      address: '25 Rue Victor Hugo',
      city: 'Strasbourg',
      region: 'Grand Est',
      country: 'France',
      latitude: 48.5734,
      longitude: 7.7521,
    },
    featured: false,
  },
];

async function seedProperties() {
  console.log('🔐 Connexion en tant qu\'admin...\n');

  try {
    // Se connecter en tant qu'admin
    await signInWithEmailAndPassword(auth, 'admin@appimo.com', 'Admin123!');
    console.log('✅ Connecté en tant qu\'admin\n');
    console.log('🌱 Début de l\'insertion des propriétés...\n');

    for (let i = 0; i < properties.length; i++) {
      const property = properties[i];
      const now = Timestamp.now();

      const docRef = await addDoc(collection(db, 'properties'), {
        ...property,
        featured: property.featured || false,
        createdAt: now,
        updatedAt: now,
      });

      console.log(`✅ Propriété ${i + 1}/${properties.length} ajoutée: ${property.title} (ID: ${docRef.id})`);
    }

    console.log('\n🎉 Toutes les propriétés ont été insérées avec succès!');
    console.log(`📊 Total: ${properties.length} propriétés`);
  } catch (error) {
    console.error('❌ Erreur lors de l\'insertion:', error);
  }

  process.exit(0);
}

seedProperties();
