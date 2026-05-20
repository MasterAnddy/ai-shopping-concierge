import type { Confidence, ProductOfferDraft } from "@aishop/shared";

export function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d.-]/g, ""));
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export function optionalNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d.-]/g, ""));
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export function firstImage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const first = value[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "imageUrl" in first) {
      const imageUrl = (first as { imageUrl?: unknown }).imageUrl;
      if (typeof imageUrl === "string") return imageUrl;
    }
    if (first && typeof first === "object" && "url" in first) {
      const url = (first as { url?: unknown }).url;
      if (typeof url === "string") return url;
    }
  }
  return undefined;
}

export function getOfferConfidence(warnings: string[]): Confidence {
  if (warnings.length >= 2) return "low";
  if (warnings.length === 1) return "medium";
  return "high";
}

export function withDefaultOfferFields(
  draft: Omit<ProductOfferDraft, "shippingFee" | "immediateCouponDiscount" | "warnings" | "confidence"> & {
    shippingFee?: number;
    immediateCouponDiscount?: number;
    warnings?: string[];
    confidence?: Confidence;
  }
): ProductOfferDraft {
  const warnings = draft.warnings ?? [];
  return {
    ...draft,
    shippingFee: draft.shippingFee ?? 0,
    immediateCouponDiscount: draft.immediateCouponDiscount ?? 0,
    warnings,
    confidence: draft.confidence ?? getOfferConfidence(warnings)
  };
}
