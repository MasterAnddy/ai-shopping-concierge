import type {
  NormalizeContext,
  ProductOfferDraft,
  ProviderCapabilities,
  ProviderSearchInput,
  RawProviderOffer,
  SiteAdapter
} from "@aishop/shared";
import { withDefaultOfferFields } from "../provider-utils";

const DEMO_OFFERS: ProductOfferDraft[] = [
  {
    externalId: "yodobashi-ipad-pro-m5-13-512",
    title: "Apple iPad Pro M5 13インチ 512GB Wi-Fi",
    platform: "yodobashi",
    url: "https://www.yodobashi.com/demo/no-live-scraping",
    imageUrl:
      "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?auto=format&fit=crop&w=800&q=80",
    brand: "Apple",
    model: "iPad Pro M5 13 512GB",
    janCode: "4549995000001",
    price: 196000,
    shippingFee: 0,
    immediateCouponDiscount: 0,
    rewards: [
      {
        type: "store_point",
        label: "ヨドバシゴールドポイント 10%",
        rate: 10,
        pointCurrency: "yodobashi_point",
        confidence: "high"
      }
    ],
    deliveryEstimate: "明日配送",
    deliveryDays: 1,
    shopName: "ヨドバシ.com",
    shopRating: 4.6,
    confidence: "medium",
    warnings: ["ヨドバシは公式API未接続のため、これはdemo fixtureです。"]
  }
];

export class YodobashiDemoAdapter implements SiteAdapter {
  readonly platform = "yodobashi" as const;

  async search(input: ProviderSearchInput): Promise<RawProviderOffer[]> {
    if (!input.includeDemoSources) return [];
    const fetchedAt = new Date().toISOString();
    return DEMO_OFFERS.map((offer) => ({
      platform: this.platform,
      externalId: offer.externalId,
      raw: offer,
      fetchedAt
    }));
  }

  normalize(raw: RawProviderOffer, _context: NormalizeContext): ProductOfferDraft {
    return withDefaultOfferFields({
      ...(raw.raw as ProductOfferDraft),
      fetchedAt: raw.fetchedAt
    });
  }

  getCapabilities(): ProviderCapabilities {
    return {
      supportsSearch: false,
      supportsItemLookup: false,
      supportsShippingEstimate: false,
      supportsPoints: true,
      supportsCoupons: false,
      supportsUsedCondition: false
    };
  }
}
