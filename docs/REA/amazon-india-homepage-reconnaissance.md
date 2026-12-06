# Amazon.in homepage reconnaissance

Date: 2026-12-06 (client date)
Target: https://www.amazon.in/

## Scope and method

REA launched an owned Chromium 158.0.8127.108 session at the homepage, waited 8 seconds, then captured screenshot, DOM, accessibility, console, and network evidence. Viewport defaults were 1280x720, English (US), UTC, light mode, reduced motion; the browser host platform and architecture were not observed. The session was terminated after capture. The resulting replay is a point-in-time observation, not a claim about all users or later page states.

## Observations

- The accessibility tree includes a shortcuts/skip-to-content area and a primary navigation banner.
- The primary header exposes the Amazon.in logo/home link, a delivery-location control (this replay displayed “Bhatkal 581320”), a department selector, search box and Go button, language selection (English), sign-in/account controls, Returns & Orders, and an empty cart.
- A second navigation row exposes All Categories and links including Amazon Pay, Mobiles, Today's Deals, Coupons, Flights, Bestsellers, New Releases, Fashion, Electronics, Customer Service, Computers, Books, Kindle eBooks, Car & Motorbike, Home & Kitchen, Video Games, Baby, Sports, Pet Supplies, Fresh, Grocery, Custom Products, Gift Cards, and other categories. Fresh and Prime have separate detail buttons.
- The document accessibility tree includes a main content area with promotional/deal cards and product/category modules (examples: under-₹499/₹599 promotions, deals under ₹999, mobile accessories, sports and fitness, stationery), a personalized recommendations/sign-in area, and a multi-column footer. The full tree is not limited to the visible viewport; use the captured screenshot for viewport layout.
- Footer groups include About Amazon, Connect with Us, Make Money with Us, Let Us Help You, language/country controls, Amazon-related properties, and legal/privacy links. A Back to top control is present.
- The shortcut list advertises keyboard actions for Search, Cart, Home, and Your orders, plus a show/hide-shortcuts button. The captured page also includes a Funzone “Play” control.

## Network and technical evidence

During the controlled replay, REA observed 87 network transactions across the capture: 21 scripts, 8 stylesheets, 46 images, 2 media, 3 fetches, 2 XHRs, 2 pings, and 2 documents. Origins included www.amazon.in, m.media-amazon.com, fls-eu.amazon.in, unagi.amazon.in, unagi-eu.amazon.com, and an AWS WAF token host. The homepage document response was HTTP 200. These are observed request metadata only: request/response bodies and header values were not selected, 25 requests were unfinished at capture end, and one request failed. This does not establish backend service boundaries or internal architecture.

## Initial journey candidates

1. Search: choose department, enter a query, inspect suggestions/results, then product detail.
2. Category browsing: All Categories or a top-level category to listing/filter/sort and product detail.
3. Product purchase: product variant/quantity, add to cart, cart review, delivery and checkout (stop before any order placement).
4. Delivery location: open location control, change postal code, observe delivery availability and page refresh/state changes.
5. Account: sign-in entry, registration entry, and return path (without entering credentials).
6. Deals and promotions: Today's Deals/coupons and homepage card links; inspect filters and product destinations.
7. Cart and returns/orders: empty-cart behavior and unauthenticated account/order entry points.
8. Locale/help/service links: language/country selection, Customer Service, Fresh and Prime entry points.

These are investigation priorities derived from exposed controls, not yet observed end-to-end journeys. Prioritize search, category-to-product, and cart flows next; then location personalization and account-gated behavior.

## Evidence and limits

- Controlled browser scenario Evidence: `ev_6b3e72165108b14348902e71e5eebda109432b534aca8bcf0e3e6ebb5ac8d756` (includes captured screenshot, DOM, accessibility, console and network data; scenario summary reports incomplete event completeness and the network limitations above).
- Accessibility capture: 43,298 bytes, SHA-256 `b271e8d83fdd773e9b8984ff9a00deb353b0947090e6cbb7504ffadaebbc8be8`.
- Screenshot and DOM were captured at initial navigation and after the wait. The browser scenario did not click controls or submit forms.
- REA reports receipt order rather than causal ordering for concurrent events, and its scenario network events do not expose initiator stacks. No source code or server-side implementation was inspected. Any architectural explanation beyond the listed request/resource observations remains a hypothesis.
