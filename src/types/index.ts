// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  phoneNumber?: string;
  avatar?: string;
  isAdmin?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Property Types
export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  VILLA = 'villa',
  LAND = 'land',
  OFFICE = 'office',
  SHOP = 'shop',
}

export enum PropertyStatus {
  FOR_SALE = 'for_sale',
  FOR_RENT = 'for_rent',
  SOLD = 'sold',
  RENTED = 'rented',
}

export enum PropertyApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Location {
  address: string;
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface Property {
  id: string;
  userId: string;
  ownerName?: string;
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  approvalStatus: PropertyApprovalStatus;
  rejectionReason?: string;
  price: number;
  priceUnit?: 'month' | 'year'; // Prix par mois ou par an (pour location)
  surface: number; // in square meters
  bedrooms?: number;
  bathrooms?: number;
  images: string[];
  location: Location;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Search & Filter Types
export interface PropertyFilters {
  type?: PropertyType[];
  status?: PropertyStatus[];
  minPrice?: number;
  maxPrice?: number;
  minSurface?: number;
  maxSurface?: number;
  bedrooms?: number;
  bathrooms?: number;
  city?: string;
  radius?: number; // in kilometers
  latitude?: number;
  longitude?: number;
}

// Message Types
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageUrl?: string;
  createdAt: Date;
  read: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  propertyId?: string;
  lastMessage?: string;
  lastMessageAt: Date;
  createdAt: Date;
}

// Payment Types
export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
}

export interface Transaction {
  id: string;
  userId: string;
  propertyId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripePaymentIntentId: string;
  createdAt: Date;
}

// Favorites
export interface Favorite {
  userId: string;
  propertyIds: string[];
}

// Report Types
export enum ReportReason {
  SPAM = 'spam',
  INAPPROPRIATE = 'inappropriate',
  FRAUD = 'fraud',
  DUPLICATE = 'duplicate',
  WRONG_INFO = 'wrong_info',
  OTHER = 'other',
}

export enum ReportStatus {
  PENDING = 'pending',
  REVIEWED = 'reviewed',
  DISMISSED = 'dismissed',
}

export interface Report {
  id: string;
  propertyId: string;
  reporterId: string;
  reporterName: string;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
}
