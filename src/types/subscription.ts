export type PlanTier = 'free' | 'pass_7d' | 'pro_monthly';

export type PaymentProvider = 'stripe' | 'mercadopago' | 'pix';

export interface Entitlements {
  plan: PlanTier;
  isPro: boolean;
  proExpiresAt: string | null;
  aiQuotaUsed: number;
  aiQuotaLimit: number;
  updatedAt: string;
}

export interface PlanOption {
  id: Exclude<PlanTier, 'free'>;
  name: string;
  badge: string;
  priceLabel: string;
  periodLabel: string;
  priceCents: number;
  description: string;
  features: string[];
}
