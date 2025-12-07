import { STRIPE_CONFIG, LISTING_PRICES, CURRENCY } from '../../config/stripe';

// This service handles the client-side Stripe integration
// Note: Payment processing requires a backend (Firebase Cloud Functions recommended)

export interface PaymentIntentData {
  amount: number;
  currency: string;
  propertyId: string;
  userId: string;
  listingType: 'basic' | 'standard' | 'premium';
}

// Get listing price based on type
export const getListingPrice = (listingType: 'basic' | 'standard' | 'premium'): number => {
  switch (listingType) {
    case 'basic':
      return LISTING_PRICES.BASIC;
    case 'standard':
      return LISTING_PRICES.STANDARD;
    case 'premium':
      return LISTING_PRICES.PREMIUM;
    default:
      return LISTING_PRICES.BASIC;
  }
};

// Create payment intent (calls Firebase Cloud Function)
export const createPaymentIntent = async (data: PaymentIntentData): Promise<string> => {
  try {
    // TODO: Replace with your Firebase Cloud Function URL
    const cloudFunctionUrl = 'https://your-region-your-project.cloudfunctions.net/createPaymentIntent';
    
    const response = await fetch(cloudFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create payment intent');
    }

    const result = await response.json();
    return result.clientSecret;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
};

// Confirm payment status (calls Firebase Cloud Function)
export const confirmPaymentStatus = async (paymentIntentId: string): Promise<boolean> => {
  try {
    // TODO: Replace with your Firebase Cloud Function URL
    const cloudFunctionUrl = 'https://your-region-your-project.cloudfunctions.net/confirmPayment';
    
    const response = await fetch(cloudFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentIntentId }),
    });

    if (!response.ok) {
      throw new Error('Failed to confirm payment');
    }

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Error confirming payment:', error);
    throw error;
  }
};

// Get Stripe publishable key
export const getStripePublishableKey = (): string => {
  return STRIPE_CONFIG.publishableKey;
};
