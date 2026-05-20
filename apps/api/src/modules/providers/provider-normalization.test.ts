import { describe, expect, it } from "vitest";
import { RakutenAdapter } from "./rakuten/rakuten-adapter";
import { YahooAdapter } from "./yahoo/yahoo-adapter";

const env = {
  API_PORT: 4000,
  WEB_ORIGIN: "http://localhost:3000",
  OPENAI_MODEL: "gpt-4.1-mini"
};

describe("Provider normalization", () => {
  it("maps Rakuten item point rate into rewards", () => {
    const adapter = new RakutenAdapter(env);
    const draft = adapter.normalize(
      {
        platform: "rakuten",
        externalId: "rakuten-1",
        fetchedAt: new Date().toISOString(),
        raw: {
          itemName: "Apple iPad Pro M5 13インチ 512GB",
          itemPrice: 198000,
          itemUrl: "https://item.rakuten.co.jp/demo",
          shopName: "楽天デモショップ",
          pointRate: 8,
          postageFlag: 1,
          janCode: "4549995000001"
        }
      },
      {}
    );

    expect(draft.rewards.some((reward) => reward.type === "campaign_point")).toBe(true);
    expect(draft.shippingFee).toBe(0);
  });

  it("maps Yahoo limited PayPay fields into rewards", () => {
    const adapter = new YahooAdapter(env);
    const draft = adapter.normalize(
      {
        platform: "yahoo",
        externalId: "yahoo-1",
        fetchedAt: new Date().toISOString(),
        raw: {
          name: "Apple iPad Pro M5 13インチ 512GB",
          price: 194000,
          url: "https://shopping.yahoo.co.jp/demo",
          janCode: "4549995000001",
          shipping: { code: 2 },
          point: { lyLimitedBonusAmount: 3500 },
          seller: { name: "Yahoo デモストア", review: { rate: 4.4 } }
        }
      },
      {}
    );

    expect(draft.rewards[0]?.pointCurrency).toBe("paypay_point");
    expect(draft.warnings).toEqual([]);
  });
});
