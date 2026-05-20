import type { SearchIntent, SearchRequest } from "@aishop/shared";
import type { AgentProvider } from "../agent/agent-provider";
import { parseIntentDeterministically } from "./deterministic-parser";

export async function parseIntent(
  request: SearchRequest,
  agentProvider?: AgentProvider
): Promise<SearchIntent> {
  const aiIntent = await agentProvider?.parseIntent(request).catch(() => undefined);
  if (aiIntent) {
    return {
      ...aiIntent,
      acceptsUsed: request.acceptsUsed ?? aiIntent.acceptsUsed,
      valuesPoints: request.valuesPoints ?? aiIntent.valuesPoints,
      valuesFastDelivery: request.valuesFastDelivery ?? aiIntent.valuesFastDelivery,
      language: request.language && request.language !== "auto" ? request.language : aiIntent.language
    };
  }

  return parseIntentDeterministically(request);
}
