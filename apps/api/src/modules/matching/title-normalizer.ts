const MARKETING_WORDS = [
  "送料無料",
  "ポイント",
  "sale",
  "セール",
  "限定",
  "公式",
  "新品",
  "中古",
  "税込",
  "即納",
  "在庫あり"
];

export function normalizeTitle(title: string): string {
  let normalized = title.normalize("NFKC").toLowerCase();
  for (const word of MARKETING_WORDS) {
    normalized = normalized.replaceAll(word.toLowerCase(), " ");
  }
  normalized = normalized
    .replace(/(\d+)\s*gb/g, "$1gb")
    .replace(/(\d+)\s*tb/g, "$1tb")
    .replace(/\s+/g, " ")
    .replace(/[【】\[\]（）()]/g, " ")
    .trim();
  return normalized;
}

export function tokenizeTitle(title: string): Set<string> {
  return new Set(
    normalizeTitle(title)
      .split(/[\s,\/\-+_]+/)
      .map((token) => token.trim())
      .filter((token) => token.length >= 2)
  );
}

export function titleSimilarity(left: string, right: string): number {
  const leftTokens = tokenizeTitle(left);
  const rightTokens = tokenizeTitle(right);
  if (leftTokens.size === 0 || rightTokens.size === 0) return 0;

  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  return intersection / union;
}

export function stableHash(input: string): string {
  let hash = 5381;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 33) ^ input.charCodeAt(index);
  }
  return (hash >>> 0).toString(36);
}
