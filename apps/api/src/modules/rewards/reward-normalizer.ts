import {
  CONFIDENCE_FACTORS,
  DEFAULT_POINT_USABILITY,
  DEFAULT_POINT_YEN_VALUE,
  EXPIRATION_FACTORS,
  type Confidence,
  type PointCurrency,
  type ProductOffer,
  type ProductOfferDraft,
  type Reward,
  type RewardBreakdown
} from "@aishop/shared";
import { randomUUID } from "node:crypto";

export type RewardNormalizerOptions = {
  pointPreferences?: Partial<Record<PointCurrency, number>>;
};

export function finalizeOfferPrices(
  draft: ProductOfferDraft,
  options: RewardNormalizerOptions = {}
): ProductOffer {
  const rewards = draft.rewards.map((reward) =>
    normalizeReward(reward, draft.price, options)
  );
  const outOfPocketPrice = Math.max(
    0,
    Math.round(draft.price + draft.shippingFee - draft.immediateCouponDiscount)
  );
  const estimatedRewardValue = Math.round(
    rewards.reduce((sum, reward) => sum + reward.estimatedYenValue, 0)
  );
  const adjustedRewardValue = Math.round(
    rewards.reduce((sum, reward) => sum + getAdjustedRewardValue(reward), 0)
  );
  const effectivePrice = Math.max(0, outOfPocketPrice - adjustedRewardValue);

  return {
    ...draft,
    id: randomUUID(),
    rewards,
    outOfPocketPrice,
    estimatedRewardValue,
    adjustedRewardValue,
    effectivePrice,
    fetchedAt: draft.fetchedAt ?? new Date().toISOString()
  };
}

export function normalizeReward(
  input: ProductOfferDraft["rewards"][number],
  price: number,
  options: RewardNormalizerOptions = {}
): Reward {
  const pointCurrency = input.pointCurrency ?? "yen";
  const pointValue =
    options.pointPreferences?.[pointCurrency] ?? DEFAULT_POINT_YEN_VALUE[pointCurrency];
  const amount = input.amount ?? calculateAmountFromRate(price, input.rate);
  const estimatedYenValue =
    input.estimatedYenValue ?? Math.round((amount ?? 0) * pointValue);

  return {
    type: input.type,
    label: input.label,
    rate: input.rate,
    amount,
    pointCurrency,
    estimatedYenValue,
    usabilityFactor:
      input.usabilityFactor ?? DEFAULT_POINT_USABILITY[pointCurrency] ?? 1,
    expirationRisk: input.expirationRisk ?? "low",
    confidence: input.confidence ?? "medium"
  };
}

export function calculateRewardBreakdown(offer: ProductOffer): RewardBreakdown {
  const confidence = getAggregateRewardConfidence(offer.rewards);
  return {
    outOfPocketPrice: offer.outOfPocketPrice,
    estimatedRewardValue: offer.estimatedRewardValue,
    adjustedRewardValue: offer.adjustedRewardValue,
    effectivePrice: offer.effectivePrice,
    confidence
  };
}

export function getAdjustedRewardValue(reward: Reward): number {
  const confidenceFactor = CONFIDENCE_FACTORS[reward.confidence];
  const expirationFactor = reward.expirationRisk
    ? EXPIRATION_FACTORS[reward.expirationRisk]
    : 1;
  return Math.round(
    reward.estimatedYenValue *
      reward.usabilityFactor *
      confidenceFactor *
      expirationFactor
  );
}

export function getAggregateRewardConfidence(rewards: Reward[]): Confidence {
  if (rewards.length === 0) return "high";
  if (rewards.some((reward) => reward.confidence === "low")) return "low";
  if (rewards.some((reward) => reward.confidence === "medium")) return "medium";
  return "high";
}

function calculateAmountFromRate(price: number, rate?: number): number | undefined {
  if (rate === undefined) return undefined;
  return Math.floor((price * rate) / 100);
}
