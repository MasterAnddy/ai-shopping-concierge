import { z } from "zod";

export const sortModeSchema = z.enum([
  "recommended",
  "lowest_display_price",
  "lowest_out_of_pocket",
  "lowest_effective_price",
  "highest_rewards",
  "fastest_delivery"
]);

export const languageSchema = z.enum(["zh", "ja", "en", "auto"]);
export const confidenceSchema = z.enum(["high", "medium", "low"]);

export const searchRequestSchema = z.object({
  query: z.string().trim().min(2).max(300),
  sortMode: sortModeSchema.default("recommended"),
  acceptsUsed: z.boolean().optional(),
  valuesPoints: z.boolean().optional(),
  valuesFastDelivery: z.boolean().optional(),
  language: languageSchema.optional().default("auto"),
  region: z.string().trim().max(40).optional()
});

export const searchIntentSchema = z.object({
  productName: z.string().trim().min(1),
  brand: z.string().trim().optional(),
  model: z.string().trim().optional(),
  budgetMin: z.number().int().nonnegative().optional(),
  budgetMax: z.number().int().positive().optional(),
  acceptsUsed: z.boolean(),
  valuesPoints: z.boolean(),
  valuesFastDelivery: z.boolean(),
  language: languageSchema,
  confidence: confidenceSchema
});

export const feedbackRequestSchema = z.object({
  sessionId: z.string().min(1),
  offerId: z.string().min(1),
  type: z.enum([
    "wrong_match",
    "stale_price",
    "bad_reward_estimate",
    "bad_recommendation"
  ])
});

export type SearchRequestInput = z.infer<typeof searchRequestSchema>;
export type SearchIntentInput = z.infer<typeof searchIntentSchema>;
