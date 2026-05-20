import type { ProductOffer, SortMode } from "@aishop/shared";

export function explainRecommendation(
  offer: ProductOffer,
  allOffers: ProductOffer[],
  sortMode: SortMode
): string {
  const cheapestDisplay = minBy(allOffers, (candidate) => candidate.price);
  const cheapestEffective = minBy(allOffers, (candidate) => candidate.effectivePrice);
  const rewardText =
    offer.adjustedRewardValue > 0
      ? `推定還元額 ${formatYen(offer.adjustedRewardValue)} を考慮`
      : "還元よりも現金支払額を重視";

  if (
    cheapestDisplay &&
    cheapestEffective &&
    cheapestDisplay.id !== cheapestEffective.id &&
    offer.id === cheapestEffective.id
  ) {
    return `標示価格では ${platformLabel(
      cheapestDisplay.platform
    )} が安く見えますが、${rewardText}すると ${platformLabel(
      offer.platform
    )} の実質価格が最も低くなります。`;
  }

  if (sortMode === "lowest_out_of_pocket") {
    return `今日支払額 ${formatYen(
      offer.outOfPocketPrice
    )} が低く、購入時の現金負担を抑えられます。`;
  }

  if (sortMode === "highest_rewards") {
    return `${rewardText}でき、ポイント重視のユーザーに向いています。`;
  }

  if (sortMode === "fastest_delivery") {
    return `${offer.deliveryEstimate ?? "配送条件が比較的良好"}で、配送重視の条件に合います。`;
  }

  return `${platformLabel(offer.platform)} は実質価格 ${formatYen(
    offer.effectivePrice
  )}、今日支払額 ${formatYen(offer.outOfPocketPrice)} でバランスが良い候補です。`;
}

export function platformLabel(platform: ProductOffer["platform"]): string {
  const labels: Record<ProductOffer["platform"], string> = {
    amazon: "Amazon",
    rakuten: "楽天市場",
    yahoo: "Yahoo!ショッピング",
    yodobashi: "ヨドバシ",
    other: "その他"
  };
  return labels[platform];
}

export function formatYen(value: number): string {
  return `¥${Math.round(value).toLocaleString("ja-JP")}`;
}

function minBy<T>(items: T[], getValue: (item: T) => number): T | undefined {
  return items.reduce<T | undefined>((best, item) => {
    if (!best) return item;
    return getValue(item) < getValue(best) ? item : best;
  }, undefined);
}
