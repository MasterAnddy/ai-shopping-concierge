import type { Reward } from "@aishop/shared";
import { formatYen } from "../../lib/format";

export function RewardList({ rewards }: { rewards: Reward[] }) {
  if (rewards.length === 0) {
    return <p className="panel-subtitle">還元情報なし</p>;
  }

  return (
    <ul className="reward-list">
      {rewards.map((reward) => (
        <li key={`${reward.type}-${reward.label}`} className="reward-item">
          <span>{reward.label}</span>
          <strong>{formatYen(reward.estimatedYenValue)}</strong>
        </li>
      ))}
    </ul>
  );
}
