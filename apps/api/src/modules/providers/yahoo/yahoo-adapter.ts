import type {
  NormalizeContext,
  ProductOfferDraft,
  ProviderCapabilities,
  ProviderSearchInput,
  RawProviderOffer,
  SiteAdapter
} from "@aishop/shared";
import { randomUUID } from "node:crypto";
import type { Env } from "../../../config/env";
import {
  asNumber,
  asString,
  firstImage,
  optionalNumber,
  optionalString,
  withDefaultOfferFields
} from "../provider-utils";

type YahooHit = Record<string, unknown>;

export class YahooAdapter implements SiteAdapter {
  readonly platform = "yahoo" as const;

  constructor(private readonly env: Env) {}

  async search(input: ProviderSearchInput): Promise<RawProviderOffer[]> {
    if (!this.env.YAHOO_CLIENT_ID) return [];

    const endpoint = new URL("https://shopping.yahooapis.jp/ShoppingWebService/V3/itemSearch");
    endpoint.searchParams.set("appid", this.env.YAHOO_CLIENT_ID);
    endpoint.searchParams.set("query", buildKeyword(input));
    endpoint.searchParams.set("results", String(Math.min(input.limit, 50)));
    endpoint.searchParams.set("image_size", "300");
    endpoint.searchParams.set("in_stock", "true");
    if (!input.intent.acceptsUsed) {
      endpoint.searchParams.set("condition", "new");
    }
    if (input.intent.budgetMin !== undefined) {
      endpoint.searchParams.set("price_from", String(input.intent.budgetMin));
    }
    if (input.intent.budgetMax !== undefined) {
      endpoint.searchParams.set("price_to", String(input.intent.budgetMax));
    }
    if (this.env.YAHOO_AFFILIATE_ID) {
      endpoint.searchParams.set("affiliate_type", "vc");
      endpoint.searchParams.set("affiliate_id", this.env.YAHOO_AFFILIATE_ID);
    }

    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Yahoo Shopping API failed: ${response.status}`);
    }

    const payload = (await response.json()) as { hits?: YahooHit[] };
    const fetchedAt = new Date().toISOString();
    return (payload.hits ?? []).map((hit) => ({
      platform: this.platform,
      externalId: asString(hit.code, asString(hit.url, randomUUID())),
      raw: hit,
      fetchedAt
    }));
  }

  normalize(raw: RawProviderOffer, _context: NormalizeContext): ProductOfferDraft {
    const hit = raw.raw as YahooHit;
    const price = asNumber(hit.price);
    const shipping = (hit.shipping ?? {}) as Record<string, unknown>;
    const point = (hit.point ?? {}) as Record<string, unknown>;
    const seller = (hit.seller ?? {}) as Record<string, unknown>;
    const sellerReview = (seller.review ?? {}) as Record<string, unknown>;
    const delivery = (hit.delivery ?? {}) as Record<string, unknown>;
    const warnings: string[] = [];

    let shippingFee = 0;
    const shippingCode = asNumber(shipping.code, -1);
    if (shippingCode === 2) {
      shippingFee = 0;
    } else if (shippingCode === 3) {
      warnings.push("条件付き送料無料のため、送料は購入前に公式サイトで確認してください。");
    } else {
      warnings.push("送料条件が不明のため、実質価格は低めに見積もられている可能性があります。");
    }

    const rewards: ProductOfferDraft["rewards"] = [];
    const lyLimitedBonusAmount = asNumber(point.lyLimitedBonusAmount);
    const lyLimitedPremiumAmount = asNumber(point.lyLimitedPremiumBonusAmount);
    if (lyLimitedBonusAmount > 0) {
      rewards.push({
        type: "store_point",
        label: "PayPayポイント（期間限定）",
        amount: lyLimitedBonusAmount,
        pointCurrency: "paypay_point",
        expirationRisk: "medium",
        confidence: "high"
      });
    }
    if (lyLimitedPremiumAmount > 0) {
      rewards.push({
        type: "campaign_point",
        label: "プレミアム会員向けPayPayポイント",
        amount: lyLimitedPremiumAmount,
        pointCurrency: "paypay_point",
        expirationRisk: "medium",
        confidence: "medium"
      });
      warnings.push("プレミアム会員向けポイントはユーザー条件により変動します。");
    }

    return withDefaultOfferFields({
      externalId: raw.externalId,
      title: asString(hit.name, "Yahoo!ショッピングの商品"),
      platform: this.platform,
      url: asString(hit.url),
      imageUrl: firstImage((hit.exImage as Record<string, unknown> | undefined)?.url) ??
        firstImage((hit.image as Record<string, unknown> | undefined)?.medium),
      brand: optionalString((hit.brand as Record<string, unknown> | undefined)?.name),
      model: undefined,
      janCode: optionalString(hit.janCode),
      price,
      shippingFee,
      immediateCouponDiscount: 0,
      rewards,
      deliveryEstimate:
        delivery.day !== undefined ? `${asNumber(delivery.day)}日配送目安` : undefined,
      deliveryDays: delivery.day !== undefined ? asNumber(delivery.day) : undefined,
      shopName: asString(seller.name),
      shopRating: optionalNumber(sellerReview.rate),
      warnings,
      fetchedAt: raw.fetchedAt
    });
  }

  getCapabilities(): ProviderCapabilities {
    return {
      supportsSearch: true,
      supportsItemLookup: true,
      supportsShippingEstimate: true,
      supportsPoints: true,
      supportsCoupons: false,
      supportsUsedCondition: true
    };
  }
}

function buildKeyword(input: ProviderSearchInput): string {
  return [input.intent.brand, input.intent.model, input.intent.productName]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
