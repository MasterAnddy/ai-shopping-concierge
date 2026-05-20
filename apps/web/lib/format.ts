import type { Platform } from "@aishop/shared";

export function formatYen(value: number): string {
  return `¥${Math.round(value).toLocaleString("ja-JP")}`;
}

export function platformLabel(platform: Platform): string {
  const labels: Record<Platform, string> = {
    amazon: "Amazon",
    rakuten: "楽天市場",
    yahoo: "Yahoo!ショッピング",
    yodobashi: "ヨドバシ",
    other: "その他"
  };
  return labels[platform];
}
