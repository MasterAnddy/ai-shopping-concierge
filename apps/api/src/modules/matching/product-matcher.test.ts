import { describe, expect, it } from "vitest";
import type { ProductOffer } from "@aishop/shared";
import { groupSameProducts } from "./product-matcher";

const baseOffer: ProductOffer = {
  id: "1",
  externalId: "1",
  title: "Apple iPad Pro M5 13インチ 512GB",
  platform: "rakuten",
  url: "https://example.com",
  brand: "Apple",
  model: "iPad Pro M5 13 512GB",
  janCode: "1234567890123",
  price: 200000,
  shippingFee: 0,
  immediateCouponDiscount: 0,
  rewards: [],
  outOfPocketPrice: 200000,
  estimatedRewardValue: 0,
  adjustedRewardValue: 0,
  effectivePrice: 200000,
  confidence: "high",
  warnings: [],
  fetchedAt: new Date().toISOString()
};

describe("Product matcher", () => {
  it("groups offers by JAN code first", () => {
    const result = groupSameProducts([
      baseOffer,
      {
        ...baseOffer,
        id: "2",
        externalId: "2",
        platform: "yahoo",
        title: "iPad Pro 13 M5 512GB 送料無料"
      }
    ]);

    expect(result.groups).toHaveLength(1);
    expect(result.groups[0]?.offerIds).toEqual(["1", "2"]);
  });

  it("keeps weak matches separate", () => {
    const result = groupSameProducts([
      baseOffer,
      {
        ...baseOffer,
        id: "3",
        externalId: "3",
        janCode: undefined,
        brand: "Sony",
        model: "WH-1000XM6",
        title: "Sony WH-1000XM6"
      }
    ]);

    expect(result.groups).toHaveLength(2);
  });
});
