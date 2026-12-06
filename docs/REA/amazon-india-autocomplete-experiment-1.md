# Amazon.in autocomplete experiment 1

Date: 2026-12-06 (client date)
Target: https://www.amazon.in/
Query: `wireless mouse`
Status: Completed for autocomplete only; the query was not submitted.

## Procedure and coverage

REA launched a fresh, provider-owned Chromium 158.0.8127.108 session and navigated to the homepage. After a 6.5-second stabilization wait, the scenario clicked `#twotabsearchtextbox` and entered the query with 14 individual key presses. It paused after `wire`, after `wireless`, then captured a final autocomplete state after the query. Accessibility was captured after each scenario action; the final state also captured a screenshot and DOM. The owned browser process was terminated after capture.

The browser URL remained `https://www.amazon.in/` throughout. No suggestion was clicked, and there was no Enter press, search submission, sign-in, cart action, or purchase action.

## Observed behavior

The DOM identifies the search input as `#twotabsearchtextbox`, with `role="searchbox"`, `aria-autocomplete="list"`, `aria-controls="sac-autocomplete-results-container"`, and `aria-haspopup="grid"`. In the final DOM snapshot, `aria-expanded` is `true`. The autocomplete container has `role="grid"`; its suggestions are row/gridcell elements exposed as buttons with accessible names.

Accessibility snapshots taken at the `wire`, `wireless`, and immediate `wireless mouse` checkpoints showed the search text in the searchbox and an empty dialog/grid. After the final wait action (REA reports 9,055 ms elapsed for that action, including capture), the accessibility tree reported “Prefix wireless mouse, 10 individual suggestions.” The list order was:

1. wireless mouse for pc
2. wireless mouse for laptop office
3. wireless mouse rechargeable
4. wireless mouse and keyboard combo
5. wireless mouse for macbook
6. wireless mouse hp
7. wireless mouse for mac
8. wireless mouse for pc gaming
9. wireless mouse bluetooth
10. wireless mouse portronics

These are the suggestions exposed in this one anonymous desktop session. The experiment did not test ArrowDown/ArrowUp, clicking a suggestion, dismissal, or Enter behavior.

## Network evidence

The recorded browser events contain 11 GET XHR requests to the same-origin `/suggestions` path. Their `prefix` values progress from `wire` through the full query (`wireless mouse`). Each recorded response had HTTP 200, with request-finished durations ranging from about 2.7 to 4.7 seconds. The capture did not select response bodies or header values, so the suggestion text above comes from the rendered DOM/accessibility tree, not from inspecting the endpoint payload.

REA reports 549 retained event rows for the selected event view, while the scenario-level completeness summary still marks the overall capture incomplete with `events` listed as missing. Treat network coverage as bounded to this capture. Request initiator stacks and causal ordering for concurrent events are not available.

## Interpretation and limits

**Observed:** the input emitted same-origin `/suggestions` XHRs for progressively longer prefixes; the final page rendered 10 ordered suggestion buttons and remained on the homepage.

**Hypothesis:** autocomplete is likely network-assisted, and its results appeared after the corresponding suggestion activity had time to settle. The captured request/response metadata and UI state do not prove which specific response supplied which displayed suggestion, because response bodies and initiator stacks were not captured.

This experiment covers one query, one fresh browser profile, one locale/location state, and one point in time. It does not establish behavior for other queries, users, regions, or later page versions.

## Evidence files and IDs

- REA evidence bundle, including the captured screenshot, DOM, accessibility snapshots, and event/network records: `docs/REA/amazon-india-autocomplete-experiment-1-evidence.json`.
- Scenario Evidence ID: `ev_82b5c910f1d4423f2fba483ddc5100fe6c415f3fc8919cabff488079aac43583`.
- Summary view Evidence ID: `ev_44da131e44234acbfa34a718193880645337eb8151ed8d3540b43f9f62471e3c`.
- Final accessibility capture: 38,458 bytes; SHA-256 `f583ca3b86e9146bbd5f0054899aab34ca0f1795e6f83e7e03de1f3503a33e6c`.
