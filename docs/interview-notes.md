# Interview Notes

## One-minute Pitch

AI 買い物コンシェルジュ is a Japanese-market shopping comparison agent. It solves the problem that the cheapest displayed price is often not the cheapest real price because points, coupons, campaign multipliers, card rewards, shipping, and point usability all affect the final value.

## Technical Highlights

- TypeScript monorepo with Next.js, Fastify, shared DTOs, Prisma schema, and Vitest
- Adapter abstraction for Rakuten, Yahoo, Amazon mock, and demo fixtures
- Reward Normalizer that separates `outOfPocketPrice` from `effectivePrice`
- Confidence and usability factors for uncertain points and limited-time rewards
- Matching engine for JAN/model/title-based product grouping
- Ranking engine with six modes and risk penalties
- Human-in-the-loop safety boundary for purchasing

## Architecture Tradeoffs

- Fastify keeps the MVP light for solo implementation.
- Runtime storage is in-memory for portfolio demos, while Prisma schema preserves a clear PostgreSQL path.
- Amazon is mocked because the MVP must avoid depending on private or unstable API access.
- Yodobashi is fixture-only because no official public product search API is assumed.

## Demo Walkthrough

1. Open the search page and run an iPad Pro query.
2. Show parsed intent and ranking modes.
3. Open Demo Story.
4. Explain how Amazon wins displayed price while Rakuten wins effective price.
5. Point to safety policy: no login, no payment, no CAPTCHA bypass.
