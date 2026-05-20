import { describe, expect, it } from "vitest";
import type { ProductOffer } from "@aishop/shared";
import { rankOffers } from "./ranking-engine";

const offers: ProductOffer[] = [
  {
    id: "amazon",
    externalId: "amazon",
    title: "iPad Pro",
    platform: "amazon",
    url: "https://example.com",
    price: 189000,
    shippingFee: 0,
    immediateCouponDiscount: 0,
    rewards: [],
    outOfPocketPrice: 189000,
    estimatedRewardValue: 0,
    adjustedRewardValue: 0,
    effectivePrice: 189000,
    confidence: "high",
    warnings: [],
    fetchedAt: new Date().toISOString()
  },
  {
    id: "rakuten",
    externalId: "rakuten",
    title: "iPad Pro",
    platform: "rakuten",
    url: "https://example.com",
    price: 198000,
    shippingFee: 0,
    immediateCouponDiscount: 8000,
    rewards: [],
    outOfPocketPrice: 190000,
    estimatedRewardValue: 20000,
    adjustedRewardValue: 17000,
    effectivePrice: 173000,
    confidence: "medium",
    warnings: ["キャンペーンポイントは推定です"],
    fetchedAt: new Date().toISOString()
  }
];

describe("Ranking engine", () => {
  it("can rank by display price", () => {
    const ranked = rankOffers("session", offers, "lowest_display_price");
    expect(ranked[0]?.offerId).toBe("amazon");
  });

  it("can rank by effective price", () => {
    const ranked = rankOffers("session", offers, "lowest_effective_price");
    expect(ranked[0]?.offerId).toBe("rakuten");
  });
});
