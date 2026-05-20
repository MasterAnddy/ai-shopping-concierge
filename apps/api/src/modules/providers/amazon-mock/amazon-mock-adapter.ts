import type {
  NormalizeContext,
  ProductOfferDraft,
  ProviderCapabilities,
  ProviderSearchInput,
  RawProviderOffer,
  SiteAdapter
} from "@aishop/shared";
import { withDefaultOfferFields } from "../provider-utils";

type MockOffer = ProductOfferDraft & {
  keywords: string[];
};

const MOCK_OFFERS: MockOffer[] = [
  {
    externalId: "amazon-ipad-pro-m5-13-512",
    title: "Apple iPad Pro M5 13インチ 512GB Wi-Fi",
    platform: "amazon",
    url: "https://www.amazon.co.jp/dp/mock-ipad-pro-m5-13-512",
    imageUrl:
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
    brand: "Apple",
    model: "iPad Pro M5 13 512GB",
    janCode: "4549995000001",
    price: 189000,
    shippingFee: 0,
    immediateCouponDiscount: 0,
    rewards: [
      {
        type: "platform_point",
        label: "Amazonポイント",
        amount: 1200,
        pointCurrency: "amazon_point",
        confidence: "high"
      }
    ],
    deliveryEstimate: "明日配送",
    deliveryDays: 1,
    shopName: "Amazon.co.jp",
    shopRating: 4.7,
    confidence: "high",
    warnings: ["Amazon はMVPでは mock adapter のデモ価格です。"],
    keywords: ["ipad", "ipad pro", "m5", "512gb", "apple"]
  },
  {
    externalId: "amazon-rtx-5070-ti",
    title: "NVIDIA GeForce RTX 5070 Ti 16GB Graphics Card",
    platform: "amazon",
    url: "https://www.amazon.co.jp/dp/mock-rtx-5070-ti",
    imageUrl:
      "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=800&q=80",
    brand: "NVIDIA",
    model: "RTX 5070 Ti",
    price: 139800,
    shippingFee: 0,
    immediateCouponDiscount: 0,
    rewards: [],
    deliveryEstimate: "2日配送",
    deliveryDays: 2,
    shopName: "Amazon.co.jp",
    shopRating: 4.6,
    confidence: "medium",
    warnings: ["Amazon はMVPでは mock adapter のデモ価格です。"],
    keywords: ["rtx", "5070", "5070 ti", "gpu", "graphics", "nvidia"]
  }
];

export class AmazonMockAdapter implements SiteAdapter {
  readonly platform = "amazon" as const;

  async search(input: ProviderSearchInput): Promise<RawProviderOffer[]> {
    const query = `${input.query} ${input.intent.productName} ${input.intent.model ?? ""}`.toLowerCase();
    const matched = MOCK_OFFERS.filter((offer) =>
      offer.keywords.some((keyword) => query.includes(keyword))
    );
    const offers = matched.length > 0 ? matched : MOCK_OFFERS.slice(0, 1);
    const fetchedAt = new Date().toISOString();

    return offers.map((offer) => ({
      platform: this.platform,
      externalId: offer.externalId,
      raw: offer,
      fetchedAt
    }));
  }

  normalize(raw: RawProviderOffer, _context: NormalizeContext): ProductOfferDraft {
    const offer = raw.raw as MockOffer;
    return withDefaultOfferFields({
      ...offer,
      fetchedAt: raw.fetchedAt
    });
  }

  getCapabilities(): ProviderCapabilities {
    return {
      supportsSearch: true,
      supportsItemLookup: false,
      supportsShippingEstimate: true,
      supportsPoints: true,
      supportsCoupons: true,
      supportsUsedCondition: false
    };
  }
}
