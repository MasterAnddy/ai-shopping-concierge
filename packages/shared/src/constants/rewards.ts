import type { Confidence, ExpirationRisk, PointCurrency } from "../types/domain";

export const CONFIDENCE_FACTORS: Record<Confidence, number> = {
  high: 1,
  medium: 0.85,
  low: 0.6
};

export const EXPIRATION_FACTORS: Record<ExpirationRisk, number> = {
  low: 1,
  medium: 0.9,
  high: 0.75
};

export const DEFAULT_POINT_USABILITY: Record<PointCurrency, number> = {
  rakuten_point: 0.95,
  yodobashi_point: 0.85,
  paypay_point: 0.9,
  amazon_point: 0.9,
  yen: 1
};

export const DEFAULT_POINT_YEN_VALUE: Record<PointCurrency, number> = {
  rakuten_point: 1,
  yodobashi_point: 1,
  paypay_point: 1,
  amazon_point: 1,
  yen: 1
};
