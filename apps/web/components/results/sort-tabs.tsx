import Link from "next/link";
import type { SortMode } from "@aishop/shared";

const SORT_LABELS: Array<{ mode: SortMode; label: string }> = [
  { mode: "recommended", label: "総合おすすめ" },
  { mode: "lowest_display_price", label: "標示価格" },
  { mode: "lowest_out_of_pocket", label: "今日支払額" },
  { mode: "lowest_effective_price", label: "実質価格" },
  { mode: "highest_rewards", label: "ポイント" },
  { mode: "fastest_delivery", label: "配送" }
];

export function SortTabs({
  sessionId,
  active
}: {
  sessionId: string;
  active: SortMode;
}) {
  return (
    <nav className="sort-tabs" aria-label="Sort results">
      {SORT_LABELS.map((item) => (
        <Link
          key={item.mode}
          href={`/search/${sessionId}?sortMode=${item.mode}`}
          data-active={active === item.mode}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
