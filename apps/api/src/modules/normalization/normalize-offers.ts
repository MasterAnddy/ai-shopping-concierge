import type {
  NormalizeContext,
  ProductOffer,
  RawProviderOffer,
  SiteAdapter
} from "@aishop/shared";
import { finalizeOfferPrices } from "../rewards/reward-normalizer";

export function normalizeProviderOffers(
  adapter: SiteAdapter,
  rawOffers: RawProviderOffer[],
  context: NormalizeContext
): ProductOffer[] {
  return rawOffers.map((rawOffer) => {
    const draft = adapter.normalize(rawOffer, context);
    return finalizeOfferPrices(draft, {
      pointPreferences: context.pointPreferences
    });
  });
}
