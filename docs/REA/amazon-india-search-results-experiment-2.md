# Amazon.in search results experiment 2

Date: 2026-12-06 (client date)
Target: https://www.amazon.in/
Query: `wireless mouse`
Status: Partial; Amazon returned an error page instead of search results on both captured attempts.

## Procedure

Two fresh REA-managed Chromium 158.0.8127.108 launch-mode scenarios were run. Each navigated to Amazon.in, waited for the homepage, filled `#twotabsearchtextbox` with `wireless mouse`, submitted with Enter, and waited eight seconds. Both browser scenarios completed their declared actions and reported termination of their owned browser process. No account controls, cart controls, purchase flows, or personal-information forms were used.

## Observed result

Both submissions navigated to the Amazon search route `/s/ref=nb_sb_noss` for the requested query. In both captures, Amazon displayed:

> Oops! It's rush hour and traffic is piling up on that page. Please try again in a short while. If you were trying to place an order, it will not have been processed at this time.

The results document returned HTTP 503 in both attempts. The final accessibility tree contained the Amazon.in logo, that error message, and a link back to the Amazon.in homepage. It contained no search-result cards.

A screenshot, DOM, and accessibility capture were saved for each failed result-page state. Both final screenshots have the same SHA-256 (`ed68c322842f11f3a5a67570d2c0e5031e1620ddf038e52d45b3487d46cd7b2f`); both DOM captures also share a digest (`f5bf4c01c9127075d228c3d963b72f6153254af1552a5e6c168e4494619b8202`).

## Network evidence

- Attempt 1 recorded 556 events and 195 network transactions. The Amazon search document request returned HTTP 503.
- Attempt 2 recorded 573 events and 199 network transactions. The Amazon search document request again returned HTTP 503.
- In both attempts, an initial homepage document response was HTTP 202, followed by a homepage response with HTTP 200 before search submission.
- Request and response bodies and header values were not selected. Some requests were unfinished when capture ended; event receipt order does not establish causality.

## Requested result details not available

Because no results page loaded, no product names, prices, ratings, review counts, delivery estimates, sponsored labels, filters, sorting controls, or comparison features were observable. I have not inferred any of these from other Amazon pages or from the homepage.

## Observations versus hypotheses

**Observed:** two fresh controlled submissions reached the search route; the results document returned HTTP 503 both times; the rendered page showed Amazon's “rush hour” error and no product cards.

**Hypothesis:** the error reflects a temporary Amazon availability or traffic-management condition. The displayed text and repeated 503 are consistent with that explanation, but they do not establish the server-side cause (for example, overload, rate limiting, or bot/WAF handling).

## Evidence references

- Combined REA evidence bundle: `docs/REA/amazon-india-search-results-experiment-2-evidence.json` (includes both result-page attempts and associated inspection views).
- Attempt 1 checkpoint bundle: `docs/REA/amazon-india-search-results-experiment-2-attempt-1-evidence.json`.
- Attempt 1 scenario Evidence ID: `ev_1436afa39f3368f12d69f08b11d19c66698fc63c61b988676cd8b3a9d26bdaef`.
- Attempt 2 scenario Evidence ID: `ev_6cb58dd78babfcfd9e4d37b1486a82901ad067030714a128dff8e8d73193e9a2`.
- The search results page must be recaptured before investigating product cards, filters, sorting, or comparison features.
