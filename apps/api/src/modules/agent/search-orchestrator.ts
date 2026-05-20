import type {
  ProductOffer,
  SearchRequest,
  SearchSessionResult,
  SiteAdapter,
  SortMode
} from "@aishop/shared";
import type { Env } from "../../config/env";
import { SimpleRateLimiter } from "../../plugins/redis";
import { parseIntent } from "../intent/intent-parser";
import { groupSameProducts } from "../matching/product-matcher";
import { normalizeProviderOffers } from "../normalization/normalize-offers";
import { createProviderAdapters } from "../providers/provider-registry";
import { rankOffers } from "../ranking/ranking-engine";
import type { InMemorySearchStorage } from "../storage/memory-storage";
import { OpenAIAgentProvider } from "./agent-provider";

export class SearchOrchestrator {
  private readonly adapters: SiteAdapter[];
  private readonly rateLimiter = new SimpleRateLimiter();
  private readonly agentProvider: OpenAIAgentProvider;

  constructor(
    private readonly env: Env,
    private readonly storage: InMemorySearchStorage
  ) {
    this.adapters = createProviderAdapters(env);
    this.agentProvider = new OpenAIAgentProvider(env);
  }

  async runSearch(request: SearchRequest): Promise<SearchSessionResult> {
    const session = this.storage.createSession({
      rawQuery: request.query,
      language: request.language ?? "auto",
      sortMode: request.sortMode
    });

    try {
      const intent = await parseIntent(request, this.agentProvider);
      const providerResults = await Promise.allSettled(
        this.adapters.map(async (adapter) => {
          if (adapter.platform === "yodobashi") return [];
          await this.waitForProvider(adapter.platform);
          const rawOffers = await adapter.search({
            query: request.query,
            intent,
            region: request.region,
            limit: 12,
            includeDemoSources: false
          });
          return normalizeProviderOffers(adapter, rawOffers, {
            region: request.region
          });
        })
      );

      const warnings: string[] = [];
      const offers = providerResults.flatMap((result, index) => {
        const adapter = this.adapters[index];
        if (!adapter) return [];
        if (result.status === "fulfilled") return result.value;
        warnings.push(`${adapter.platform} adapter failed: ${result.reason}`);
        return [];
      });

      if (!this.env.RAKUTEN_APPLICATION_ID || !this.env.RAKUTEN_ACCESS_KEY) {
        warnings.push("Rakuten API keys are not configured; live Rakuten results are skipped.");
      }
      if (!this.env.YAHOO_CLIENT_ID) {
        warnings.push("Yahoo Client ID is not configured; live Yahoo results are skipped.");
      }

      const validOffers = offers.filter((offer) => offer.price > 0 && offer.url.length > 0);
      if (validOffers.length < offers.length) {
        warnings.push("Some provider results were skipped because price or URL was missing.");
      }

      const deduped = groupSameProducts(validOffers);
      const recommendations = rankOffers(session.sessionId, deduped.offers, request.sortMode);

      return this.storage.completeSession(session.sessionId, {
        intent,
        offers: deduped.offers,
        productGroups: deduped.groups,
        recommendations,
        warnings
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return this.storage.failSession(session.sessionId, [message]);
    }
  }

  rerankSession(session: SearchSessionResult, sortMode: SortMode): SearchSessionResult {
    return {
      ...session,
      sortMode,
      recommendations: rankOffers(session.sessionId, session.offers, sortMode)
    };
  }

  async getDemoStory(): Promise<{
    offers: ProductOffer[];
    recommendations: ReturnType<typeof rankOffers>;
    explanation: string;
  }> {
    const intent = {
      productName: "Apple iPad Pro M5 13インチ 512GB",
      brand: "Apple",
      model: "iPad Pro M5 13 512GB",
      acceptsUsed: false,
      valuesPoints: true,
      valuesFastDelivery: false,
      language: "ja" as const,
      confidence: "high" as const
    };

    const demoAdapters = this.adapters.filter((adapter) =>
      ["amazon", "yodobashi"].includes(adapter.platform)
    );
    const rawAndAdapter = await Promise.all(
      demoAdapters.map(async (adapter) => ({
        adapter,
        rawOffers: await adapter.search({
          query: "iPad Pro M5 13 512GB",
          intent,
          limit: 3,
          includeDemoSources: true
        })
      }))
    );

    const rakutenDemo = createRakutenStoryOffer();
    const offers = [
      ...rawAndAdapter.flatMap(({ adapter, rawOffers }) =>
        normalizeProviderOffers(adapter, rawOffers, {})
      ),
      rakutenDemo
    ];
    const deduped = groupSameProducts(offers);
    const recommendations = rankOffers("demo-story", deduped.offers, "lowest_effective_price");

    return {
      offers: deduped.offers,
      recommendations,
      explanation:
        "標示価格では Amazon が安く見えますが、楽天スーパーSALE、楽天カード還元、即時クーポンを考慮すると楽天の実質価格が最も低くなります。"
    };
  }

  private async waitForProvider(platform: string): Promise<void> {
    if (platform === "yahoo") await this.rateLimiter.wait(platform, 1000);
    if (platform === "rakuten") await this.rateLimiter.wait(platform, 300);
  }
}

function createRakutenStoryOffer(): ProductOffer {
  const draft = {
    externalId: "rakuten-story-ipad-pro-m5-13-512",
    title: "Apple iPad Pro M5 13インチ 512GB Wi-Fi",
    platform: "rakuten" as const,
    url: "https://item.rakuten.co.jp/demo/ipad-pro-m5-13-512",
    imageUrl:
      "https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=800&q=80",
    brand: "Apple",
    model: "iPad Pro M5 13 512GB",
    janCode: "4549995000001",
    price: 198000,
    shippingFee: 0,
    immediateCouponDiscount: 8000,
    rewards: [
      {
        type: "platform_point" as const,
        label: "楽天通常ポイント 1%",
        rate: 1,
        pointCurrency: "rakuten_point" as const,
        confidence: "high" as const,
        expirationRisk: "low" as const
      },
      {
        type: "campaign_point" as const,
        label: "楽天スーパーSALE + 買い回り",
        amount: 13000,
        pointCurrency: "rakuten_point" as const,
        usabilityFactor: 0.9,
        confidence: "medium" as const,
        expirationRisk: "medium" as const
      },
      {
        type: "credit_card_reward" as const,
        label: "楽天カード還元",
        rate: 2,
        pointCurrency: "rakuten_point" as const,
        confidence: "medium" as const,
        expirationRisk: "low" as const
      }
    ],
    deliveryEstimate: "2日配送",
    deliveryDays: 2,
    shopName: "楽天デモショップ",
    shopRating: 4.5,
    confidence: "medium" as const,
    warnings: ["キャンペーンポイントとカード還元はユーザー条件により変動します。"]
  };

  return normalizeProviderOffers(
    {
      platform: "rakuten",
      search: async () => [],
      normalize: () => draft,
      getCapabilities: () => ({
        supportsSearch: true,
        supportsItemLookup: true,
        supportsShippingEstimate: false,
        supportsPoints: true,
        supportsCoupons: true,
        supportsUsedCondition: false
      })
    },
    [{ platform: "rakuten", externalId: draft.externalId, raw: draft, fetchedAt: new Date().toISOString() }],
    {}
  )[0]!;
}
