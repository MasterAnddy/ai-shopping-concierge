import type { SearchRequest, SearchSessionResult, SortMode } from "@aishop/shared";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export async function createSearch(request: SearchRequest): Promise<{
  sessionId: string;
  status: string;
  warnings: string[];
}> {
  const response = await fetch(`${API_BASE_URL}/api/search`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(request),
    cache: "no-store"
  });
  if (!response.ok) throw new Error("Search request failed");
  return response.json() as Promise<{ sessionId: string; status: string; warnings: string[] }>;
}

export async function getSearch(
  sessionId: string,
  sortMode?: SortMode
): Promise<SearchSessionResult> {
  const url = new URL(`${API_BASE_URL}/api/search/${sessionId}`);
  if (sortMode) url.searchParams.set("sortMode", sortMode);
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Search session not found");
  return response.json() as Promise<SearchSessionResult>;
}

export async function getDemoStory() {
  const response = await fetch(`${API_BASE_URL}/api/demo/story`, { cache: "no-store" });
  if (!response.ok) throw new Error("Demo story unavailable");
  return response.json() as Promise<{
    offers: SearchSessionResult["offers"];
    recommendations: SearchSessionResult["recommendations"];
    explanation: string;
    safety: string[];
  }>;
}

export async function getProductGroup(productGroupId: string) {
  const response = await fetch(`${API_BASE_URL}/api/product-groups/${productGroupId}`, {
    cache: "no-store"
  });
  if (!response.ok) throw new Error("Product group not found");
  return response.json() as Promise<{
    group: SearchSessionResult["productGroups"][number];
    offers: SearchSessionResult["offers"];
  }>;
}
