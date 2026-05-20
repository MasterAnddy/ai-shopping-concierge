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

type RakutenItem = Record<string, unknown>;

export class RakutenAdapter implements SiteAdapter {
  readonly platform = "rakuten" as const;

  constructor(private readonly env: Env) {}

  async search(input: ProviderSearchInput): Promise<RawProviderOffer[]> {
    if (!this.env.RAKUTEN_APPLICATION_ID || !this.env.RAKUTEN_ACCESS_KEY) {
      return [];
    }

    const endpoint = new URL(
      "https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260401"
    );
    endpoint.searchParams.set("applicationId", this.env.RAKUTEN_APPLICATION_ID);
    endpoint.searchParams.set("accessKey", this.env.RAKUTEN_ACCESS_KEY);
    if (this.env.RAKUTEN_AFFILIATE_ID) {
      endpoint.searchParams.set("affiliateId", this.env.RAKUTEN_AFFILIATE_ID);
    }
    endpoint.searchParams.set("format", "json");
    endpoint.searchParams.set("formatVersion", "2");
    endpoint.searchParams.set("keyword", buildKeyword(input));
    endpoint.searchParams.set("hits", String(Math.min(input.limit, 30)));
    endpoint.searchParams.set("sort", "+itemPrice");

    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Rakuten API failed: ${response.status}`);
    }

    const payload = (await response.json()) as { items?: RakutenItem[] };
    const fetchedAt = new Date().toISOString();
    return (payload.items ?? []).map((item) => ({
      platform: this.platform,
      externalId: asString(item.itemCode, asString(item.itemUrl, randomUUID())),
      raw: item,
      fetchedAt
    }));
  }

  normalize(raw: RawProviderOffer, _context: NormalizeContext): ProductOfferDraft {
    const item = raw.raw as RakutenItem;
    const price = asNumber(item.itemPrice);
    const pointRate = asNumber(item.pointRate, 1);
    const postageFlag = asNumber(item.postageFlag, -1);
    const warnings: string[] = [];
    const shippingFee = postageFlag === 1 ? 0 : 0;

    if (postageFlag !== 1) {
      warnings.push("送料はAPI上で金額不明のため、実質価格は低めに見積もられている可能性があります。");
    }

    const rewards: ProductOfferDraft["rewards"] = [];
    rewards.push({
      type: "platform_point",
      label: "楽天通常ポイント",
      rate: Math.min(pointRate, 1),
      pointCurrency: "rakuten_point",
      confidence: "high",
      expirationRisk: "low"
    });
    if (pointRate > 1) {
      rewards.push({
        type: "campaign_point",
        label: `楽天商品別ポイント ${pointRate}倍`,
        rate: pointRate - 1,
        pointCurrency: "rakuten_point",
        confidence: "medium",
        expirationRisk: "medium"
      });
      warnings.push("楽天の倍率ポイントは商品別倍率を元にした推定です。");
    }

    return withDefaultOfferFields({
      externalId: raw.externalId,
      title: asString(item.itemName, "楽天市場の商品"),
      platform: this.platform,
      url: asString(item.affiliateUrl, asString(item.itemUrl)),
      imageUrl: firstImage(item.mediumImageUrls) ?? firstImage(item.smallImageUrls),
      brand: undefined,
      model: undefined,
      janCode: optionalString(item.janCode),
      price,
      shippingFee,
      immediateCouponDiscount: 0,
      rewards,
      deliveryEstimate: asNumber(item.asurakuFlag) === 1 ? "あす楽対応" : undefined,
      deliveryDays: asNumber(item.asurakuFlag) === 1 ? 1 : undefined,
      shopName: asString(item.shopName),
      shopRating: optionalNumber(item.reviewAverage),
      warnings,
      fetchedAt: raw.fetchedAt
    });
  }

  getCapabilities(): ProviderCapabilities {
    return {
      supportsSearch: true,
      supportsItemLookup: true,
      supportsShippingEstimate: false,
      supportsPoints: true,
      supportsCoupons: false,
      supportsUsedCondition: false
    };
  }
}

function buildKeyword(input: ProviderSearchInput): string {
  return [input.intent.brand, input.intent.model, input.intent.productName]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 128);
}
