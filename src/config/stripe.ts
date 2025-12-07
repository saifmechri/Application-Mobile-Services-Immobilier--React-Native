// Stripe Configuration
export const STRIPE_CONFIG = {
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_your_publishable_key',
  merchantIdentifier: 'merchant.com.appimo.realestate', // For Apple Pay
  urlScheme: 'appimo', // For payment redirects
};

// Listing Prices (in cents)
export const LISTING_PRICES = {
  BASIC: 500, // $5.00 - Basic listing (7 days)
  STANDARD: 1000, // $10.00 - Standard listing (30 days)
  PREMIUM: 2000, // $20.00 - Premium/Featured listing (30 days + promoted)
};

export const CURRENCY = 'usd';
