import type { SearchIntent, SearchLanguage, SearchRequest } from "@aishop/shared";

const BRAND_NAMES = [
  "Apple",
  "NVIDIA",
  "ASUS",
  "MSI",
  "Sony",
  "Nintendo",
  "Canon",
  "Panasonic",
  "Dyson",
  "Anker",
  "Samsung",
  "Microsoft",
  "Google",
  "Lenovo",
  "Dell"
];

export function parseIntentDeterministically(request: SearchRequest): SearchIntent {
  const language = request.language && request.language !== "auto"
    ? request.language
    : detectLanguage(request.query);
  const budget = extractBudget(request.query);
  const brand = detectBrand(request.query);
  const model = detectModel(request.query);
  const productName = cleanupProductName(request.query, brand, model);

  return {
    productName,
    brand,
    model,
    budgetMin: budget.min,
    budgetMax: budget.max,
    acceptsUsed: request.acceptsUsed ?? detectAcceptsUsed(request.query),
    valuesPoints: request.valuesPoints ?? /ポイント|還元|実質|point|reward/i.test(request.query),
    valuesFastDelivery:
      request.valuesFastDelivery ?? /快速|早く|速達|今日|明日|fast|quick|same day/i.test(request.query),
    language,
    confidence: model || brand ? "medium" : "low"
  };
}

function detectLanguage(query: string): SearchLanguage {
  if (/[\u3040-\u30ff]/.test(query)) return "ja";
  if (/[\u4e00-\u9fff]/.test(query)) return "zh";
  return "en";
}

function detectBrand(query: string): string | undefined {
  return BRAND_NAMES.find((brand) => new RegExp(`\\b${brand}\\b`, "i").test(query));
}

function detectModel(query: string): string | undefined {
  const patterns = [
    /rtx\s*\d{4}\s*(?:ti|super)?/i,
    /ipad\s+pro\s+m\d\s*(?:\d{2})?\s*(?:\d{3}gb|\d+tb)?/i,
    /iphone\s+\d{2}\s*(?:pro|max|plus)?/i,
    /wh-?\d{4}xm\d/i,
    /m\d\s*(?:\d{2})?\s*(?:\d{3}gb|\d+tb)?/i
  ];

  for (const pattern of patterns) {
    const match = query.match(pattern);
    if (match?.[0]) return match[0].replace(/\s+/g, " ").trim();
  }
  return undefined;
}

function extractBudget(query: string): { min?: number; max?: number } {
  const maxMatch = query.match(/(?:under|below|以内|以下|まで|予算|预算)\s*[¥￥]?\s*([\d,]+)\s*(?:円|yen|jpy)?/i);
  if (maxMatch?.[1]) return { max: Number(maxMatch[1].replaceAll(",", "")) };

  const yenMatch = query.match(/[¥￥]\s*([\d,]+)/);
  if (yenMatch?.[1]) return { max: Number(yenMatch[1].replaceAll(",", "")) };

  const manMatch = query.match(/(\d+(?:\.\d+)?)\s*万\s*円?/);
  if (manMatch?.[1]) return { max: Math.round(Number(manMatch[1]) * 10000) };

  return {};
}

function detectAcceptsUsed(query: string): boolean {
  if (/中古不可|二手不要|新品のみ|new only/i.test(query)) return false;
  return /中古|二手|used|second hand/i.test(query);
}

function cleanupProductName(query: string, brand?: string, model?: string): string {
  let cleaned = query
    .replace(/帮我|比較して|比べて|find|cheapest|最便宜|最安|買いたい|我想买/gi, " ")
    .replace(/Amazon|楽天市場|楽天|Yahoo!?ショッピング|Yahoo|ヨドバシ/gi, " ")
    .replace(/ポイント|還元|実質価格|価格|送料|配送|快速|早く/gi, " ")
    .replace(/[「」"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (brand && !new RegExp(brand, "i").test(cleaned)) {
    cleaned = `${brand} ${cleaned}`;
  }
  if (model && !cleaned.toLowerCase().includes(model.toLowerCase())) {
    cleaned = `${cleaned} ${model}`;
  }

  return cleaned || model || brand || query.trim();
}
