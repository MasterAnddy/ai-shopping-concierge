import type { SortMode } from "@aishop/shared";
import { ResultsView } from "../../../components/results/results-view";
import { getSearch } from "../../../lib/api-client";

const SORT_MODES = new Set<SortMode>([
  "recommended",
  "lowest_display_price",
  "lowest_out_of_pocket",
  "lowest_effective_price",
  "highest_rewards",
  "fastest_delivery"
]);

export default async function SearchPage({
  params,
  searchParams
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ sortMode?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const sortMode = SORT_MODES.has(resolvedSearchParams.sortMode as SortMode)
    ? (resolvedSearchParams.sortMode as SortMode)
    : undefined;
  const result = await getSearch(resolvedParams.sessionId, sortMode);

  return (
    <main className="page">
      <ResultsView result={result} />
    </main>
  );
}
