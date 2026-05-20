import type { Confidence, ProductGroup, ProductOffer } from "@aishop/shared";
import { normalizeTitle, stableHash, titleSimilarity } from "./title-normalizer";

type GroupAccumulator = ProductGroup & {
  offers: ProductOffer[];
};

export function groupSameProducts(offers: ProductOffer[]): {
  offers: ProductOffer[];
  groups: ProductGroup[];
} {
  const groups: GroupAccumulator[] = [];

  for (const offer of offers) {
    const existing = groups.find((group) => isSameGroup(group, offer));
    if (existing) {
      existing.offers.push(offer);
      existing.offerIds.push(offer.id);
      continue;
    }

    const fingerprint = getFingerprint(offer);
    groups.push({
      id: `group_${stableHash(fingerprint)}`,
      normalizedTitle: normalizeTitle(offer.title),
      brand: offer.brand,
      model: offer.model,
      janCode: offer.janCode,
      fingerprint,
      confidence: getGroupConfidence(offer),
      offerIds: [offer.id],
      offers: [offer]
    });
  }

  const productGroups = groups.map(({ offers: _offers, ...group }) => group);
  const offersWithGroups = groups.flatMap((group) =>
    group.offers.map((offer) => ({ ...offer, productGroupId: group.id }))
  );

  return {
    offers: offersWithGroups,
    groups: productGroups
  };
}

function isSameGroup(group: GroupAccumulator, offer: ProductOffer): boolean {
  if (group.janCode && offer.janCode && group.janCode === offer.janCode) return true;

  const hasBrandModel =
    group.brand &&
    offer.brand &&
    group.brand.toLowerCase() === offer.brand.toLowerCase() &&
    group.model &&
    offer.model &&
    group.model.toLowerCase() === offer.model.toLowerCase();
  if (hasBrandModel) return true;

  const similarity = titleSimilarity(group.normalizedTitle, offer.title);
  const brandCompatible =
    !group.brand ||
    !offer.brand ||
    group.brand.toLowerCase() === offer.brand.toLowerCase();
  return brandCompatible && similarity >= 0.85;
}

function getFingerprint(offer: ProductOffer): string {
  if (offer.janCode) return `jan:${offer.janCode}`;
  if (offer.brand && offer.model) {
    return `model:${offer.brand.toLowerCase()}:${offer.model.toLowerCase()}`;
  }
  return `title:${normalizeTitle(offer.title)}`;
}

function getGroupConfidence(offer: ProductOffer): Confidence {
  if (offer.janCode) return "high";
  if (offer.brand && offer.model) return "medium";
  return "low";
}
