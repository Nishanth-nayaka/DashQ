# Amazon.in search journey analysis

Date: 2026-12-06 (client date)
Target: https://www.amazon.in/
Status: Partial; the search journey is not yet verified.

## Scope

The requested query was `wireless mouse`. The planned anonymous sequence was to fill the homepage search box, wait for autocomplete, submit with Enter, and inspect the results page. No login, cart, checkout, order, purchase, or payment action was included.

## Observed facts

- The earlier homepage accessibility capture exposes a search control named “Search Amazon.in”, a department selector defaulting to All Categories, and a Go button. This establishes the homepage search entry point only; it does not establish suggestion behavior.
- REA's scenario schema rejected a locator using role `searchbox`; the tool-reported supported role set did not include `searchbox`, so the locator was corrected to the supported `textbox` role.
- The corrected `capture_browser_scenario` call did not return a REA result. The MCP client reported `timed out awaiting tools/call after 450s`.
- A retained-Evidence query after that timeout found one `capture_browser_scenario` record: the earlier homepage capture (`ev_6b3e72165108b14348902e71e5eebda109432b534aca8bcf0e3e6ebb5ac8d756`). It found no retained search-scenario record at that time.

## Unknowns

- Whether the timed-out scenario completed its fill, autocomplete wait, Enter submission, and results wait.
- Whether autocomplete suggestions appeared, their labels, keyboard/mouse interactions, or dismissal behavior.
- Search result URL and response state, result count, cards, facets/filters, sorting options, and product-card interactions.
- Search-specific network transactions, scripts, and request/response details.
- Whether the launched browser completed cleanup after the client timeout.

The timeout without a REA result does not prove that the browser work stopped, completed, or cleaned up. I did not replay the same sequence. REA exposes no browser-session status tool in this session to resolve that uncertainty. No search screenshots or search Evidence are available to include from this attempt.

## Continuation needed

The Codex REA client deadline needs enough headroom for scenario execution, cleanup, and Evidence delivery. The setting identified by REA recovery guidance is `mcp_servers.<server-id>.tool_timeout_sec` (seconds). The attempted call exceeded the current 450-second deadline. After the deadline is raised and the client reconnects, inspect available REA Evidence/provider state first; only then resume the query journey. If no usable result exists and cleanup is confirmed, capture the homepage search field and autocomplete state, submit the query, then inspect results, filters, sorting, and product cards. Capture screenshots and network metadata without request/response bodies unless a specific question requires them.

## Evidence references

- Homepage reconnaissance report: `docs/REA/amazon-india-homepage-reconnaissance.md`.
- Homepage scenario Evidence: `ev_6b3e72165108b14348902e71e5eebda109432b534aca8bcf0e3e6ebb5ac8d756`.
- The failed client call produced no search Evidence ID. The homepage scenario does not contain search results or autocomplete observations.

## Hypotheses

None are recorded: no dynamic search behavior was returned by REA in this attempt.
