import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
  DocumentData,
  Timestamp
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Property, PropertyFilters, PropertyApprovalStatus } from '../../types';

const PROPERTIES_COLLECTION = 'properties';

// Convert Firestore timestamp to Date
const convertTimestamp = (data: DocumentData): Property => {
  return {
    ...data,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  } as Property;
};

// Create a new property
export const createProperty = async (propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  // Filter out undefined values to avoid Firestore errors
  const cleanData = Object.fromEntries(
    Object.entries(propertyData).filter(([_, value]) => value !== undefined)
  );
  
  const docRef = await addDoc(collection(db, PROPERTIES_COLLECTION), {
    ...cleanData,
    approvalStatus: PropertyApprovalStatus.PENDING, // Toutes les nouvelles annonces en attente
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

// Get all properties with optional filters
export const getProperties = async (filters?: PropertyFilters, pageSize: number = 20, lastDoc?: any): Promise<Property[]> => {
  const constraints: QueryConstraint[] = [];

  // Only show approved properties
  constraints.push(where('approvalStatus', '==', PropertyApprovalStatus.APPROVED));

  if (filters) {
    if (filters.type && filters.type.length > 0) {
      constraints.push(where('type', 'in', filters.type));
    }
    if (filters.status && filters.status.length > 0) {
      constraints.push(where('status', 'in', filters.status));
    }
    if (filters.minPrice !== undefined) {
      constraints.push(where('price', '>=', filters.minPrice));
    }
    if (filters.maxPrice !== undefined) {
      constraints.push(where('price', '<=', filters.maxPrice));
    }
    if (filters.city) {
      constraints.push(where('location.city', '==', filters.city));
    }
  }

  // Remove orderBy to avoid composite index requirement
  // We'll sort client-side instead
  constraints.push(limit(pageSize));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, PROPERTIES_COLLECTION), ...constraints);
  const querySnapshot = await getDocs(q);

  const properties = querySnapshot.docs.map(doc => {
    const data = convertTimestamp(doc.data());
    return { ...data, id: doc.id } as Property;
  });

  // Sort by createdAt desc client-side
  return properties.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Get a single property by ID
export const getPropertyById = async (propertyId: string): Promise<Property | null> => {
  const docRef = doc(db, PROPERTIES_COLLECTION, propertyId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = convertTimestamp(docSnap.data());
    return { ...data, id: docSnap.id };
  }
  return null;
};

// Get properties by user ID
export const getPropertiesByUserId = async (userId: string): Promise<Property[]> => {
  const q = query(
    collection(db, PROPERTIES_COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => {
    const data = convertTimestamp(doc.data());
    return { ...data, id: doc.id } as Property;
  });
};

// Update a property
export const updateProperty = async (propertyId: string, updates: Partial<Property>): Promise<void> => {
  // Filter out undefined values to avoid Firestore errors
  const cleanUpdates = Object.fromEntries(
    Object.entries(updates).filter(([_, value]) => value !== undefined)
  );
  
  const docRef = doc(db, PROPERTIES_COLLECTION, propertyId);
  await updateDoc(docRef, {
    ...cleanUpdates,
    updatedAt: Timestamp.now(),
  });
};

// Delete a property
export const deleteProperty = async (propertyId: string): Promise<void> => {
  console.log('deleteProperty called for:', propertyId);
  
  try {
    const docRef = doc(db, PROPERTIES_COLLECTION, propertyId);
    
    // Check if document exists first
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      console.log('Property not found:', propertyId);
      throw new Error('Annonce introuvable');
    }
    
    console.log('Property found, deleting...');
    await deleteDoc(docRef);
    console.log('Property deleted successfully:', propertyId);
  } catch (error) {
    console.error('Error in deleteProperty:', error);
    throw error;
  }
};

// Get pending properties for admin approval
export const getPendingProperties = async (): Promise<Property[]> => {
  const q = query(
    collection(db, PROPERTIES_COLLECTION),
    where('approvalStatus', '==', PropertyApprovalStatus.PENDING)
  );
  const querySnapshot = await getDocs(q);

  const properties = querySnapshot.docs.map(doc => {
    const data = convertTimestamp(doc.data());
    return { ...data, id: doc.id } as Property;
  });
  
  // Sort by createdAt on client side
  return properties.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Approve a property
export const approveProperty = async (propertyId: string): Promise<void> => {
  console.log('approveProperty called with ID:', propertyId);
  
  try {
    // Check if property exists first
    const docRef = doc(db, PROPERTIES_COLLECTION, propertyId);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.error('Property not found:', propertyId);
      throw new Error('Annonce introuvable');
    }
    
    console.log('Property exists, current data:', docSnap.data());
    console.log('Updating to APPROVED status...');
    
    await updateDoc(docRef, {
      approvalStatus: PropertyApprovalStatus.APPROVED,
      updatedAt: Timestamp.now(),
    });
    
    console.log('Property approved successfully:', propertyId);
    
    // Verify update
    const updatedSnap = await getDoc(docRef);
    console.log('Updated property data:', updatedSnap.data());
  } catch (error) {
    console.error('Error in approveProperty:', error);
    throw error;
  }
};

// Reject a property
export const rejectProperty = async (propertyId: string, reason: string): Promise<void> => {
  console.log('Rejecting property:', propertyId, 'Reason:', reason);
  const docRef = doc(db, PROPERTIES_COLLECTION, propertyId);
  await updateDoc(docRef, {
    approvalStatus: PropertyApprovalStatus.REJECTED,
    rejectionReason: reason,
    updatedAt: Timestamp.now(),
  });
  console.log('Property rejected:', propertyId);
};

// Search properties by location radius (simplified version)
// Note: For production, consider using GeoFirestore for better geoqueries
export const searchPropertiesByLocation = async (
  latitude: number,
  longitude: number,
  radiusKm: number
): Promise<Property[]> => {
  // This is a simplified implementation
  // For production, use geohashing or GeoFirestore library
  const allProperties = await getProperties();
  
  return allProperties.filter(property => {
    const distance = calculateDistance(
      latitude,
      longitude,
      property.location.latitude,
      property.location.longitude
    );
    return distance <= radiusKm;
  });
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (value: number): number => {
  return (value * Math.PI) / 180;
};
