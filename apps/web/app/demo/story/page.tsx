import { OfferCard } from "../../../components/results/offer-card";
import { getDemoStory } from "../../../lib/api-client";

export default async function DemoStoryPage() {
  const story = await getDemoStory();
  const recommendationsByOffer = new Map(
    story.recommendations.map((recommendation) => [recommendation.offerId, recommendation])
  );
  const offersByRank = story.recommendations
    .map((recommendation) => story.offers.find((offer) => offer.id === recommendation.offerId))
    .filter((offer): offer is (typeof story.offers)[number] => Boolean(offer));

  return (
    <main className="page">
      <div className="story-grid">
        <section className="story-callout">{story.explanation}</section>
        <section className="summary-strip">
          <h1 className="panel-title">Demo: 標示価格最安 vs 実質価格最安</h1>
          <p className="panel-subtitle">
            Amazon は標示価格が安く、楽天はクーポンと還元を含めた実質価格が安い、という作品集用シナリオです。
          </p>
        </section>
        {offersByRank.map((offer) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            recommendation={recommendationsByOffer.get(offer.id)}
          />
        ))}
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Safety boundary</h2>
          </div>
          <div className="search-form">
            <ul className="doc-list">
              {story.safety.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
