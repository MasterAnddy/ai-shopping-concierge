export type Platform = "amazon" | "rakuten" | "yahoo" | "yodobashi" | "other";
export type Confidence = "high" | "medium" | "low";
export type ExpirationRisk = "low" | "medium" | "high";

export type PointCurrency =
  | "rakuten_point"
  | "yodobashi_point"
  | "paypay_point"
  | "amazon_point"
  | "yen";

export type RewardType =
  | "store_point"
  | "platform_point"
  | "campaign_point"
  | "credit_card_reward"
  | "coupon"
  | "cashback";

export type Reward = {
  type: RewardType;
  label: string;
  rate?: number;
  amount?: number;
  pointCurrency?: PointCurrency;
  estimatedYenValue: number;
  usabilityFactor: number;
  expirationRisk?: ExpirationRisk;
  confidence: Confidence;
};

export type ProductOffer = {
  id: string;
  externalId: string;
  title: string;
  platform: Platform;
  url: string;
  imageUrl?: string;
  brand?: string;
  model?: string;
  janCode?: string;
  productGroupId?: string;

  price: number;
  shippingFee: number;
  immediateCouponDiscount: number;

  rewards: Reward[];

  outOfPocketPrice: number;
  estimatedRewardValue: number;
  adjustedRewardValue: number;
  effectivePrice: number;

  deliveryEstimate?: string;
  deliveryDays?: number;
  shopName?: string;
  shopRating?: number;

  confidence: Confidence;
  warnings: string[];
  fetchedAt: string;
};

export type ProductOfferDraft = Omit<
  ProductOffer,
  | "id"
  | "outOfPocketPrice"
  | "estimatedRewardValue"
  | "adjustedRewardValue"
  | "effectivePrice"
  | "rewards"
  | "fetchedAt"
> & {
  rewards: Array<
    Partial<Reward> &
      Pick<Reward, "type" | "label"> & {
        pointCurrency?: PointCurrency;
      }
  >;
  fetchedAt?: string;
};

export type ProductGroup = {
  id: string;
  normalizedTitle: string;
  brand?: string;
  model?: string;
  janCode?: string;
  fingerprint: string;
  confidence: Confidence;
  offerIds: string[];
};

export type SortMode =
  | "recommended"
  | "lowest_display_price"
  | "lowest_out_of_pocket"
  | "lowest_effective_price"
  | "highest_rewards"
  | "fastest_delivery";

export type SearchLanguage = "zh" | "ja" | "en" | "auto";

export type SearchIntent = {
  productName: string;
  brand?: string;
  model?: string;
  budgetMin?: number;
  budgetMax?: number;
  acceptsUsed: boolean;
  valuesPoints: boolean;
  valuesFastDelivery: boolean;
  language: SearchLanguage;
  confidence: Confidence;
};

export type SearchRequest = {
  query: string;
  sortMode: SortMode;
  acceptsUsed?: boolean;
  valuesPoints?: boolean;
  valuesFastDelivery?: boolean;
  language?: SearchLanguage;
  region?: string;
};

export type Recommendation = {
  id: string;
  sessionId: string;
  offerId: string;
  productGroupId?: string;
  sortMode: SortMode;
  rank: number;
  score: number;
  reason: string;
  warnings: string[];
};

export type SearchSessionResult = {
  sessionId: string;
  rawQuery: string;
  language: SearchLanguage;
  status: "queued" | "running" | "completed" | "failed";
  sortMode: SortMode;
  intent?: SearchIntent;
  offers: ProductOffer[];
  productGroups: ProductGroup[];
  recommendations: Recommendation[];
  warnings: string[];
  createdAt: string;
  updatedAt: string;
};

export type ProviderSearchInput = {
  query: string;
  intent: SearchIntent;
  region?: string;
  limit: number;
  includeDemoSources?: boolean;
};

export type RawProviderOffer = {
  platform: Platform;
  externalId: string;
  raw: unknown;
  fetchedAt: string;
};

export type ProviderCapabilities = {
  supportsSearch: boolean;
  supportsItemLookup: boolean;
  supportsShippingEstimate: boolean;
  supportsPoints: boolean;
  supportsCoupons: boolean;
  supportsUsedCondition: boolean;
};

export type NormalizeContext = {
  region?: string;
  pointPreferences?: Partial<Record<PointCurrency, number>>;
};

export interface SiteAdapter {
  platform: Platform;
  search(input: ProviderSearchInput): Promise<RawProviderOffer[]>;
  normalize(raw: RawProviderOffer, context: NormalizeContext): ProductOfferDraft;
  getCapabilities(): ProviderCapabilities;
}

export type RewardBreakdown = {
  outOfPocketPrice: number;
  estimatedRewardValue: number;
  adjustedRewardValue: number;
  effectivePrice: number;
  confidence: Confidence;
};
