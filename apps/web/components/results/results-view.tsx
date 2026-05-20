import type { ProductOffer, Recommendation, SearchSessionResult } from "@aishop/shared";
import { OfferCard } from "./offer-card";
import { SortTabs } from "./sort-tabs";

export function ResultsView({ result }: { result: SearchSessionResult }) {
  const offersById = new Map(result.offers.map((offer) => [offer.id, offer]));
  const sortedOffers = result.recommendations
    .map((recommendation) => ({
      recommendation,
      offer: offersById.get(recommendation.offerId)
    }))
    .filter((item): item is { recommendation: Recommendation; offer: ProductOffer } =>
      Boolean(item.offer)
    );

  return (
    <div className="results-stack">
      <section className="summary-strip">
        <div className="summary-row">
          <span className="pill">Query: {result.rawQuery}</span>
          {result.intent?.productName ? <span className="pill">{result.intent.productName}</span> : null}
          {result.intent?.brand ? <span className="pill">{result.intent.brand}</span> : null}
          {result.intent?.model ? <span className="pill">{result.intent.model}</span> : null}
        </div>
        <SortTabs sessionId={result.sessionId} active={result.sortMode} />
        {result.warnings.length > 0 ? (
          <ul className="warning-list">
            {result.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        ) : null}
      </section>

      {sortedOffers.length > 0 ? (
        sortedOffers.map(({ offer, recommendation }) => (
          <OfferCard key={offer.id} offer={offer} recommendation={recommendation} />
        ))
      ) : (
        <section className="panel empty-state">
          <div>
            <h2 className="panel-title">結果がありません</h2>
            <p className="panel-subtitle">
              API key が未設定の場合は Amazon mock の対象キーワードを試してください。
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
