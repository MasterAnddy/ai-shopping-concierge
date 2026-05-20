# Safety Policy

This project is a shopping comparison and recommendation agent, not an autonomous purchasing agent.

## Forbidden

- Automatic login
- Password entry
- Credit card or CVV storage
- Automatic payment
- Automatic order placement
- CAPTCHA bypass
- Anti-bot bypass
- Scraping pages that violate site terms
- Reading user-specific member prices without explicit authorization

## Allowed

- Official marketplace APIs
- Affiliate APIs
- Publicly licensed data feeds
- Fixture data for demos
- Opening product links
- User-authorized browser assistance in future versions, excluding checkout confirmation

## Playwright Boundary

The MVP does not use Playwright. A future browser-assist feature may open a product page or cart page after explicit user consent, but it must not log in, solve CAPTCHA, enter passwords, enter payment information, or submit final payment.
