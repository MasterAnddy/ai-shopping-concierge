# AI 買い物コンシェルジュ

Japanese marketplace AI shopping comparison MVP. The product thesis is simple:

**The lowest displayed price is not always the lowest real price.**

This app compares Japanese e-commerce offers by separating:

- `outOfPocketPrice`: cash paid today
- `effectivePrice`: theoretical real price after coupons, points, cashback, and reward risk adjustment

## MVP Scope

- Natural-language search in Chinese, Japanese, or English
- AI intent parsing with an OpenAI provider and deterministic fallback
- Rakuten Ichiba Item Search API adapter
- Yahoo!ショッピング商品検索 API v3 adapter
- Amazon mock adapter
- Yodobashi fixture-only demo source
- Reward Normalizer / 還元率計算エンジン
- Product normalization, matching, and deduplication
- Six ranking modes:
  - 総合おすすめ
  - 標示価格が最安
  - 今日支払額が最安
  - 実質価格が最安
  - ポイント還元重視
  - 配送重視
- Human-in-the-loop purchase links only

## Demo Story

The portfolio demo highlights a Japanese-market-specific problem:

> 標示価格では Amazon が安く見えますが、楽天スーパーSALE、楽天カード還元、即時クーポンを考慮すると楽天の実質価格が最も低くなります。

Open `/demo/story` after running the app. The scenario uses fixture data for Amazon, Rakuten, and Yodobashi so it works without private API keys.

## Architecture

```txt
Next.js Web App
  -> Search UI / Results UI / Reward Breakdown UI

Fastify API
  -> Agent Orchestrator
  -> Intent Parser
  -> Provider Adapters
  -> Reward Normalizer
  -> Product Matching
  -> Ranking Engine
  -> Explanation Engine

PostgreSQL + Prisma schema
Redis-ready cache/rate-limit abstraction
```

Runtime storage is in memory for the MVP demo. The Prisma schema is implemented in `packages/db/prisma/schema.prisma` so the storage layer can be swapped to PostgreSQL without changing the product-facing API.

## Reward Formula

```txt
outOfPocketPrice =
  price + shippingFee - immediateCouponDiscount

estimatedRewardValue =
  sum(each reward.estimatedYenValue)

adjustedRewardValue =
  sum(
    reward.estimatedYenValue
    * reward.usabilityFactor
    * confidenceFactor(reward.confidence)
    * expirationFactor(reward.expirationRisk)
  )

effectivePrice =
  outOfPocketPrice - adjustedRewardValue
```

Default factors:

```txt
confidence: high=1.0, medium=0.85, low=0.6
expiration: low=1.0, medium=0.9, high=0.75
point usability:
  rakuten_point=0.95
  paypay_point=0.9
  yodobashi_point=0.85
  amazon_point=0.9
  yen=1.0
```

## Running Locally

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Optional live API keys:

```txt
RAKUTEN_APPLICATION_ID=
RAKUTEN_ACCESS_KEY=
YAHOO_CLIENT_ID=
OPENAI_API_KEY=
```

Without keys, the app still runs with Amazon mock results and the demo story.

## Safety Boundary

The app never:

- logs in automatically
- enters passwords
- stores credit cards or CVV
- submits payment
- places orders
- bypasses CAPTCHA or anti-bot systems
- scrapes pages that are not allowed by site rules

The final purchase step is always a link to the merchant site where the user confirms the details.

## Portfolio Pitch

This project demonstrates:

- AI intent parsing
- TypeScript monorepo architecture
- marketplace API adapter design
- Japanese reward/point normalization
- price confidence modeling
- recommendation ranking
- safety-first agent boundaries
- affiliate-ready commerce design without payment automation
