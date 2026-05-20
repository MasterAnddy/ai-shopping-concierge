import { describe, expect, it } from "vitest";
import { finalizeOfferPrices } from "./reward-normalizer";

describe("Reward Normalizer", () => {
  it("separates today's payment from theoretical effective price", () => {
    const offer = finalizeOfferPrices({
      externalId: "rakuten-demo",
      title: "iPad Pro M5 13 512GB",
      platform: "rakuten",
      url: "https://example.com",
      price: 198000,
      shippingFee: 0,
      immediateCouponDiscount: 8000,
      rewards: [
        {
          type: "platform_point",
          label: "楽天通常ポイント",
          rate: 1,
          pointCurrency: "rakuten_point",
          confidence: "high"
        },
        {
          type: "campaign_point",
          label: "スーパーSALE + 買い回り",
          amount: 13000,
          pointCurrency: "rakuten_point",
          usabilityFactor: 0.9,
          expirationRisk: "medium",
          confidence: "medium"
        }
      ],
      confidence: "medium",
      warnings: []
    });

    expect(offer.outOfPocketPrice).toBe(190000);
    expect(offer.estimatedRewardValue).toBe(14980);
    expect(offer.adjustedRewardValue).toBe(10832);
    expect(offer.effectivePrice).toBe(179168);
  });

  it("uses user-specific point value overrides", () => {
    const offer = finalizeOfferPrices(
      {
        externalId: "paypay-demo",
        title: "Camera",
        platform: "yahoo",
        url: "https://example.com",
        price: 100000,
        shippingFee: 500,
        immediateCouponDiscount: 0,
        rewards: [
          {
            type: "store_point",
            label: "PayPayポイント",
            amount: 10000,
            pointCurrency: "paypay_point",
            confidence: "high"
          }
        ],
        confidence: "high",
        warnings: []
      },
      { pointPreferences: { paypay_point: 0.8 } }
    );

    expect(offer.estimatedRewardValue).toBe(8000);
    expect(offer.adjustedRewardValue).toBe(7200);
    expect(offer.effectivePrice).toBe(93300);
  });
});
