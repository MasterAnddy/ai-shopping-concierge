import type { ProductOffer } from "@aishop/shared";
import { formatYen } from "../../lib/format";

export function PriceBreakdown({ offer }: { offer: ProductOffer }) {
  const rewardConfidence = getRewardConfidenceLabel(offer);

  return (
    <div className="price-grid" aria-label="Price breakdown">
      <PriceCell label="標示価格" value={formatYen(offer.price)} />
      <PriceCell label="送料" value={formatYen(offer.shippingFee)} />
      <PriceCell label="クーポン" value={`-${formatYen(offer.immediateCouponDiscount)}`} />
      <PriceCell label="今日支払額" value={formatYen(offer.outOfPocketPrice)} />
      <PriceCell label="実質価格" value={formatYen(offer.effectivePrice)} strong />
      <PriceCell label="通常ポイント" value={formatYen(sumReward(offer, ["store_point", "platform_point"]))} />
      <PriceCell label="キャンペーン" value={formatYen(sumReward(offer, ["campaign_point"]))} />
      <PriceCell label="カード還元" value={formatYen(sumReward(offer, ["credit_card_reward"]))} />
      <PriceCell label="推定還元額" value={formatYen(offer.adjustedRewardValue)} />
      <PriceCell label="還元信頼度" value={rewardConfidence} />
    </div>
  );
}

function PriceCell({
  label,
  value,
  strong
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="price-cell">
      <div className="price-label">{label}</div>
      <div className={strong ? "price-value strong" : "price-value"}>{value}</div>
    </div>
  );
}

function sumReward(offer: ProductOffer, types: ProductOffer["rewards"][number]["type"][]) {
  return offer.rewards
    .filter((reward) => types.includes(reward.type))
    .reduce((sum, reward) => sum + reward.estimatedYenValue, 0);
}

function getRewardConfidenceLabel(offer: ProductOffer): string {
  if (offer.rewards.some((reward) => reward.confidence === "low")) return "低";
  if (offer.rewards.some((reward) => reward.confidence === "medium")) return "中";
  return "高";
}
