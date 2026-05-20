import Image from "next/image";
import Link from "next/link";
import { ExternalLink, GitCompareArrows } from "lucide-react";
import type { ProductOffer, Recommendation } from "@aishop/shared";
import { platformLabel } from "../../lib/format";
import { PriceBreakdown } from "../rewards/price-breakdown";
import { RewardList } from "../rewards/reward-list";

export function OfferCard({
  offer,
  recommendation
}: {
  offer: ProductOffer;
  recommendation?: Recommendation;
}) {
  return (
    <article className="offer-card">
      {offer.imageUrl ? (
        <Image
          className="offer-image"
          src={offer.imageUrl}
          alt={offer.title}
          width={272}
          height={272}
        />
      ) : (
        <div className="offer-image" aria-hidden="true" />
      )}
      <div className="offer-body">
        <div className="offer-heading">
          <span className="platform">{platformLabel(offer.platform)}</span>
          <h2 className="offer-title">{offer.title}</h2>
          <div className="meta-row">
            {offer.shopName ? <span className="pill">{offer.shopName}</span> : null}
            {offer.shopRating ? <span className="pill">評価 {offer.shopRating}</span> : null}
            {offer.deliveryEstimate ? <span className="pill">{offer.deliveryEstimate}</span> : null}
          </div>
        </div>

        <PriceBreakdown offer={offer} />
        <RewardList rewards={offer.rewards} />

        {recommendation ? <p className="reason">{recommendation.reason}</p> : null}

        {offer.warnings.length > 0 ? (
          <ul className="warning-list">
            {offer.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        ) : null}

        <div className="card-actions">
          <a className="primary-button" href={offer.url} target="_blank" rel="noreferrer">
            <ExternalLink size={17} aria-hidden="true" />
            公式サイトで確認
          </a>
          {offer.productGroupId ? (
            <Link className="secondary-button" href={`/compare/${offer.productGroupId}`}>
              <GitCompareArrows size={17} aria-hidden="true" />
              同款を比較
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
