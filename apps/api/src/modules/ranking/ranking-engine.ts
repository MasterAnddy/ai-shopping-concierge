import type { ProductOffer, Recommendation, SortMode } from "@aishop/shared";
import { CONFIDENCE_FACTORS } from "@aishop/shared";
import { randomUUID } from "node:crypto";
import { explainRecommendation } from "../explanation/explainer";
import { getAggregateRewardConfidence } from "../rewards/reward-normalizer";

export function rankOffers(
  sessionId: string,
  offers: ProductOffer[],
  sortMode: SortMode
): Recommendation[] {
  const scored = offers.map((offer) => ({
    offer,
    score: getScore(offer, offers, sortMode)
  }));

  scored.sort((left, right) => {
    if (sortMode === "lowest_display_price") return left.offer.price - right.offer.price;
    if (sortMode === "lowest_out_of_pocket") {
      return left.offer.outOfPocketPrice - right.offer.outOfPocketPrice;
    }
    if (sortMode === "lowest_effective_price") {
      return left.offer.effectivePrice - right.offer.effectivePrice;
    }
    if (sortMode === "highest_rewards") {
      return (
        right.offer.adjustedRewardValue - left.offer.adjustedRewardValue ||
        left.offer.effectivePrice - right.offer.effectivePrice
      );
    }
    if (sortMode === "fastest_delivery") {
      return (
        getDeliveryDays(left.offer) - getDeliveryDays(right.offer) ||
        left.offer.effectivePrice - right.offer.effectivePrice
      );
    }
    return right.score - left.score;
  });

  return scored.map(({ offer, score }, index) => ({
    id: randomUUID(),
    sessionId,
    offerId: offer.id,
    productGroupId: offer.productGroupId,
    sortMode,
    rank: index + 1,
    score: round(score),
    reason: explainRecommendation(offer, offers, sortMode),
    warnings: offer.warnings
  }));
}

export function getScore(
  offer: ProductOffer,
  allOffers: ProductOffer[],
  sortMode: SortMode
): number {
  if (sortMode !== "recommended") {
    return getModeSpecificScore(offer, allOffers, sortMode);
  }

  const effectivePriceScore = inversePriceScore(
    offer.effectivePrice,
    allOffers.map((candidate) => candidate.effectivePrice)
  );
  const outOfPocketScore = inversePriceScore(
    offer.outOfPocketPrice,
    allOffers.map((candidate) => candidate.outOfPocketPrice)
  );
  const rewardConfidenceScore =
    CONFIDENCE_FACTORS[getAggregateRewardConfidence(offer.rewards)] * 100;
  const shopTrustScore = getShopTrustScore(offer);
  const deliveryScore = getDeliveryScore(offer);
  const matchConfidenceScore = CONFIDENCE_FACTORS[offer.confidence] * 100;
  const riskPenalty = getRiskPenalty(offer);

  return (
    0.4 * effectivePriceScore +
    0.2 * outOfPocketScore +
    0.15 * rewardConfidenceScore +
    0.1 * shopTrustScore +
    0.1 * deliveryScore +
    0.05 * matchConfidenceScore -
    riskPenalty
  );
}

function getModeSpecificScore(
  offer: ProductOffer,
  allOffers: ProductOffer[],
  sortMode: SortMode
): number {
  if (sortMode === "lowest_display_price") {
    return inversePriceScore(
      offer.price,
      allOffers.map((candidate) => candidate.price)
    );
  }
  if (sortMode === "lowest_out_of_pocket") {
    return inversePriceScore(
      offer.outOfPocketPrice,
      allOffers.map((candidate) => candidate.outOfPocketPrice)
    );
  }
  if (sortMode === "highest_rewards") {
    const maxReward = Math.max(...allOffers.map((candidate) => candidate.adjustedRewardValue));
    return maxReward === 0 ? 0 : (offer.adjustedRewardValue / maxReward) * 100;
  }
  if (sortMode === "fastest_delivery") return getDeliveryScore(offer);
  return inversePriceScore(
    offer.effectivePrice,
    allOffers.map((candidate) => candidate.effectivePrice)
  );
}

function inversePriceScore(price: number, prices: number[]): number {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (max === min) return 100;
  return ((max - price) / (max - min)) * 100;
}

function getShopTrustScore(offer: ProductOffer): number {
  if (offer.shopRating === undefined) return 70;
  return Math.min(100, Math.max(0, (offer.shopRating / 5) * 100));
}

function getDeliveryScore(offer: ProductOffer): number {
  const days = getDeliveryDays(offer);
  if (days <= 0) return 100;
  if (days === 1) return 90;
  if (days === 2) return 80;
  if (days <= 5) return 65;
  if (days <= 10) return 45;
  return 25;
}

function getDeliveryDays(offer: ProductOffer): number {
  if (offer.deliveryDays !== undefined) return offer.deliveryDays;
  const text = offer.deliveryEstimate ?? "";
  if (text.includes("今日") || text.includes("きょう")) return 0;
  if (text.includes("明日") || text.includes("あす")) return 1;
  const match = text.match(/(\d+)\s*日/);
  if (match?.[1]) return Number(match[1]);
  return 99;
}

function getRiskPenalty(offer: ProductOffer): number {
  let penalty = 0;
  if (offer.warnings.some((warning) => warning.includes("送料"))) penalty += 8;
  if (offer.warnings.some((warning) => warning.includes("条件"))) penalty += 6;
  if (offer.confidence === "low") penalty += 10;
  if ((offer.shopRating ?? 5) < 3.5) penalty += 8;
  if (getAggregateRewardConfidence(offer.rewards) === "low") penalty += 8;
  return penalty;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
