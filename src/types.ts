export interface PaymentLink {
  id: string;
  slug: string;
  title: string;
  description: string;
  amount: number; // in cents
  currency: string;
  interval?: 'one_time' | 'month' | 'year';
  category: 'saas' | 'service' | 'digital' | 'donation' | 'event';
  imageUrl?: string;
  active: boolean;
  collectAddress: boolean;
  collectPhone: boolean;
  createdAt: number;
  totalSales: number;
  revenue: number;
}

export interface Transaction {
  id: string;
  linkId: string;
  linkTitle: string;
  amount: number; // in cents
  currency: string;
  status: 'succeeded' | 'processing' | 'failed' | 'refunded';
  customerName: string;
  customerEmail: string;
  paymentMethod: {
    type: 'card' | 'apple_pay' | 'google_pay';
    brand?: 'visa' | 'mastercard' | 'amex';
    last4?: string;
  };
  stripePaymentIntentId: string;
  stripeCheckoutSessionId?: string;
  fee: number; // in cents
  net: number; // in cents
  createdAt: number;
  riskScore: number; // 0 - 100
  receiptUrl?: string;
  refundReason?: string;
  refundedAt?: number;
}

export interface TransactionStats {
  totalVolume: number;
  netVolume: number;
  totalFees: number;
  totalCount: number;
  successfulCount: number;
  successRate: number;
  activeLinksCount: number;
}

export interface ServerHealth {
  status: string;
  hasStripeKey: boolean;
  publishableKey: string | null;
  timestamp: number;
}
