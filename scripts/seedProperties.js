// Script to populate Firestore with sample property listings
// Run with: node scripts/seedProperties.js

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD_0c0d44A1QmV1hCNrISEzggV6iv0Cbo4",
  authDomain: "immo-app-3em.firebaseapp.com",
  projectId: "immo-app-3em",
  storageBucket: "immo-app-3em.firebasestorage.app",
  messagingSenderId: "516423305232",
  appId: "1:516423305232:android:cab1da0b245f0f448b6295",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample properties data
const sampleProperties = [
  {
    userId: "demo-user-1",
    title: "Appartement moderne 3 pièces - Centre ville",
    description: "Magnifique appartement de 75m² au cœur de Paris. Entièrement rénové avec goût, il dispose d'un séjour lumineux, 2 chambres spacieuses, une cuisine équipée et une salle de bain moderne. Proche de tous commerces et transports.",
    type: "apartment",
    status: "for_sale",
    price: 450000,
    surface: 75,
    bedrooms: 2,
    bathrooms: 1,
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
    ],
    location: {
      address: "15 Rue de Rivoli",
      city: "Paris",
      region: "Île-de-France",
      country: "France",
      latitude: 48.8566,
      longitude: 2.3522
    },
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-1",
    title: "Villa luxueuse avec piscine",
    description: "Superbe villa de 200m² sur un terrain de 1000m². 5 chambres, 3 salles de bain, piscine chauffée, garage double. Vue panoramique sur les montagnes. Idéale pour une famille.",
    type: "house",
    status: "for_sale",
    price: 850000,
    surface: 200,
    bedrooms: 5,
    bathrooms: 3,
    images: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
    ],
    location: {
      address: "25 Avenue des Pins",
      city: "Nice",
      region: "Provence-Alpes-Côte d'Azur",
      country: "France",
      latitude: 43.7102,
      longitude: 7.2620
    },
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-2",
    title: "Studio cosy - Quartier Latin",
    description: "Charmant studio de 25m² parfait pour étudiant ou jeune actif. Cuisine équipée, salle de bain avec douche. Au 3ème étage sans ascenseur. Disponible immédiatement.",
    type: "apartment",
    status: "for_rent",
    price: 850,
    surface: 25,
    bedrooms: 0,
    bathrooms: 1,
    images: [
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800",
      "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800"
    ],
    location: {
      address: "8 Rue Saint-Jacques",
      city: "Paris",
      region: "Île-de-France",
      country: "France",
      latitude: 48.8499,
      longitude: 2.3469
    },
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-2",
    title: "Loft industriel - Quartier branché",
    description: "Loft atypique de 120m² dans ancien entrepôt rénové. Double hauteur sous plafond, poutres apparentes, cuisine américaine haut de gamme. 2 chambres en mezzanine.",
    type: "apartment",
    status: "for_sale",
    price: 620000,
    surface: 120,
    bedrooms: 2,
    bathrooms: 1,
    images: [
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800",
      "https://images.unsplash.com/photo-1574643156929-51fa098b0394?w=800",
      "https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=800"
    ],
    location: {
      address: "42 Rue de la République",
      city: "Lyon",
      region: "Auvergne-Rhône-Alpes",
      country: "France",
      latitude: 45.7640,
      longitude: 4.8357
    },
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-3",
    title: "Maison de ville avec jardin",
    description: "Belle maison de ville de 150m² avec jardin arboré de 300m². 4 chambres, bureau, 2 salles de bain, cuisine équipée donnant sur terrasse. Garage et cave.",
    type: "house",
    status: "for_sale",
    price: 580000,
    surface: 150,
    bedrooms: 4,
    bathrooms: 2,
    images: [
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800"
    ],
    location: {
      address: "18 Rue du Parc",
      city: "Bordeaux",
      region: "Nouvelle-Aquitaine",
      country: "France",
      latitude: 44.8378,
      longitude: -0.5792
    },
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-3",
    title: "Appartement T2 avec balcon",
    description: "Bel appartement T2 de 55m² avec balcon et vue dégagée. Séjour spacieux, chambre avec placard, cuisine équipée, parking sécurisé. Résidence récente avec ascenseur.",
    type: "apartment",
    status: "for_rent",
    price: 1200,
    surface: 55,
    bedrooms: 1,
    bathrooms: 1,
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800"
    ],
    location: {
      address: "33 Avenue Foch",
      city: "Marseille",
      region: "Provence-Alpes-Côte d'Azur",
      country: "France",
      latitude: 43.2965,
      longitude: 5.3698
    },
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-4",
    title: "Penthouse avec terrasse panoramique",
    description: "Exceptionnel penthouse de 180m² avec terrasse de 100m². Vue à 360° sur la ville. 3 chambres suite, salon double, cuisine design. Prestations haut de gamme.",
    type: "apartment",
    status: "for_sale",
    price: 1200000,
    surface: 180,
    bedrooms: 3,
    bathrooms: 3,
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800",
      "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800"
    ],
    location: {
      address: "88 Boulevard Haussmann",
      city: "Paris",
      region: "Île-de-France",
      country: "France",
      latitude: 48.8738,
      longitude: 2.3184
    },
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: "demo-user-4",
    title: "Mas provençal avec piscine",
    description: "Authentique mas provençal de 250m² entièrement restauré. 6 chambres, 4 salles de bain, piscine à débordement, pool house. Sur 2 hectares de terrain avec oliviers.",
    type: "house",
    status: "for_sale",
    price: 1500000,
    surface: 250,
    bedrooms: 6,
    bathrooms: 4,
    images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800",
      "https://images.unsplash.com/photo-1600047509358-9dc75507daeb?w=800",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800"
    ],
    location: {
      address: "Chemin des Lavandes",
      city: "Aix-en-Provence",
      region: "Provence-Alpes-Côte d'Azur",
      country: "France",
      latitude: 43.5297,
      longitude: 5.4474
    },
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Function to add properties to Firestore
async function seedProperties() {
  console.log('🚀 Début de l\'ajout des annonces...\n');

  try {
    const propertiesRef = collection(db, 'properties');
    
    for (let i = 0; i < sampleProperties.length; i++) {
      const property = sampleProperties[i];
      const docRef = await addDoc(propertiesRef, property);
      console.log(`✅ Annonce ${i + 1}/${sampleProperties.length} ajoutée avec ID: ${docRef.id}`);
      console.log(`   Titre: ${property.title}`);
      console.log(`   Prix: ${property.price.toLocaleString('fr-FR')}€`);
      console.log(`   Ville: ${property.location.city}\n`);
    }

    console.log('\n🎉 Toutes les annonces ont été ajoutées avec succès!');
    console.log(`📊 Total: ${sampleProperties.length} propriétés créées`);
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout des annonces:', error);
  }
}

// Run the seed function
seedProperties();
