# API Source Policy

## MVP Sources

- Rakuten Ichiba Item Search API
- Yahoo!ショッピング商品検索 API v3
- Amazon mock adapter
- Yodobashi fixture-only demo data

## Rakuten

The Rakuten adapter targets the official Ichiba Item Search API. It uses official fields for item price, URL, shop name, review data, image URLs, and item point rate.

Shipping is treated conservatively. If the API does not provide an exact shipping amount, the UI shows a warning instead of pretending the final price is certain.

## Yahoo!ショッピング

The Yahoo adapter targets the official v3 itemSearch endpoint. It maps price, image, seller, review, JAN code, shipping condition, delivery, and PayPay point fields.

Fields that changed after PayPay limited-time point migration should use the newer `lyLimited...` response fields.

## Amazon

The MVP does not call a live Amazon API. The adapter is mocked so the app can demonstrate the interface and ranking logic without depending on access to Amazon Creators API.

## Yodobashi

Yodobashi is fixture-only in the demo story. The app does not scrape Yodobashi pages and does not claim the demo values are live prices.
