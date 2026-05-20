"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import type { SortMode } from "@aishop/shared";
import { createSearch } from "../../lib/api-client";

const SORT_OPTIONS: Array<{ value: SortMode; label: string }> = [
  { value: "recommended", label: "総合おすすめ" },
  { value: "lowest_effective_price", label: "実質価格が最安" },
  { value: "lowest_out_of_pocket", label: "今日支払額が最安" },
  { value: "lowest_display_price", label: "標示価格が最安" },
  { value: "highest_rewards", label: "ポイント還元重視" },
  { value: "fastest_delivery", label: "配送重視" }
];

export function SearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("iPad Pro M5 13インチ 512GB 実質価格で比較");
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const [acceptsUsed, setAcceptsUsed] = useState(false);
  const [valuesPoints, setValuesPoints] = useState(true);
  const [valuesFastDelivery, setValuesFastDelivery] = useState(false);
  const [region, setRegion] = useState("東京都");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setIsSubmitting(true);
    try {
      const result = await createSearch({
        query,
        sortMode,
        acceptsUsed,
        valuesPoints,
        valuesFastDelivery,
        language: "auto",
        region
      });
      router.push(`/search/${result.sessionId}?sortMode=${sortMode}`);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Search failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="query">自然言語リクエスト</label>
        <input
          id="query"
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="RTX 5070 Ti を実質価格で比較して"
          required
          minLength={2}
        />
      </div>

      <div className="field">
        <label htmlFor="sortMode">比較軸</label>
        <select
          id="sortMode"
          className="select"
          value={sortMode}
          onChange={(event) => setSortMode(event.target.value as SortMode)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="region">配送地域</label>
        <input
          id="region"
          className="text-input"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
        />
      </div>

      <div className="toggle-row">
        <label className="toggle">
          <span>中古も含める</span>
          <input
            type="checkbox"
            checked={acceptsUsed}
            onChange={(event) => setAcceptsUsed(event.target.checked)}
          />
        </label>
        <label className="toggle">
          <span>ポイント還元を重視</span>
          <input
            type="checkbox"
            checked={valuesPoints}
            onChange={(event) => setValuesPoints(event.target.checked)}
          />
        </label>
        <label className="toggle">
          <span>配送速度を重視</span>
          <input
            type="checkbox"
            checked={valuesFastDelivery}
            onChange={(event) => setValuesFastDelivery(event.target.checked)}
          />
        </label>
      </div>

      {error ? <p className="warning-list">{error}</p> : null}

      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? <Sparkles size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
        {isSubmitting ? "比較中" : "比較する"}
      </button>
    </form>
  );
}
