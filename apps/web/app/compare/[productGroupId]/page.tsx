import { OfferCard } from "../../../components/results/offer-card";
import { getProductGroup } from "../../../lib/api-client";

export default async function ComparePage({
  params
}: {
  params: Promise<{ productGroupId: string }>;
}) {
  const resolvedParams = await params;
  const { group, offers } = await getProductGroup(resolvedParams.productGroupId);

  return (
    <main className="page">
      <section className="summary-strip">
        <h1 className="panel-title">{group.normalizedTitle}</h1>
        <div className="summary-row">
          {group.brand ? <span className="pill">{group.brand}</span> : null}
          {group.model ? <span className="pill">{group.model}</span> : null}
          {group.janCode ? <span className="pill">JAN {group.janCode}</span> : null}
          <span className="pill">同款判定 {group.confidence}</span>
        </div>
      </section>
      <div className="results-stack" style={{ marginTop: 12 }}>
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </main>
  );
}
