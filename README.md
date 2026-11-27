# The Price Ledger

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/cryoras/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/cryoras/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A newspaper-inspired Black Friday and Cyber Monday 2026 deal ledger. Thirty offers across six stores and eight departments, with search, combined category/store/discount filters, five sorting options, and an evidence file for every deal. All prices are USD.

Entry for [the make.fun black-friday-deal-finder-01 bounty](https://make.fun/bounty/black-friday-deal-finder-01).

**Verification status (27 Nov 2026, ~15:00 WIB): complete.** All 21 Playwright browser checks pass
(search, every filter, all five sorts, detail routes, phone layout, zero external requests, zero
console errors); the four screenshots are real Chromium renders of this site; two `main.ts` runs are
byte-identical; six sampled deals were re-checked against the live web (see Verification below).

## Run

Requires Node 22.18+; uses only the standard library. No install or build step.

```sh
node serve.ts
# open http://localhost:8080
MAKEFUN_OUTPUT_DIR=/tmp/price-ledger-output node main.ts
```

`main.ts` copies the site and four screenshots and builds the dossier with the unchanged competition library. System fonts, local ES modules, local CSS, no requests to outside origins. Store and evidence links load only when followed.

## Research and limitations

Prices were read in this build session on **27 November 2026**. Each record carries the research completion timestamp **07:47 UTC / 14:47 WIB**, both prices, its direct product URL, evidence source, reference-price type and verdict. This is a static snapshot, not a live inventory feed. Browser-reader caches may predate the reading time; the check timestamp records when the source was read, not a guarantee of an uncached response.

Exa and Tavily search and page-reading MCP tools were each attempted and retried. All returned `MCP tool call requires approval, but approval policy is never`. Research continued using the available `web.run` reader/search tools. No Exa or Tavily result is represented as a successful verification.

* **Best Buy (5):** read individual product pages and their sale prices and “comparable value” references. The site labels these honestly rather than claiming they were previous transaction prices.
* **Dyson (5):** read sale/was prices and product identities from the brand's deals page, then individual product pages, which showed in-stock purchase controls.
* **LEGO (6):** read Black Friday pricing and follow direct product links. Product pages explain the reference was offered before November 27.
* **Nike (5):** read exact selected product variants, shown sale and list prices. Extra coupon codes differ between listing and product pages, so no coupon saving is included or promised.
* **Walmart (4):** Beats $99/$299 and JBL $19.94/$67.26 read at retailer pages. GoPro and Sertapedic prices read in Kiplinger's current Walmart roundup; direct store pages confirm the product identity. Kiplinger is explicitly the source for these two. Beats' lowest-of-year verdict is also attributed to Kiplinger.
* **Amazon (5):** TechRadar's current Amazon roundup names the products, store and both prices. Direct ASIN URLs were decoded from its outbound links; the Amazon reader was blocked. These are source-verified prices with source-linked product destinations, not independent live Amazon-page checks.

Full records and exclusions are in `research/price-ledger.json`. `research/link-audit.txt` prints every product URL and the basis for its identity. We do not claim complete price history. TRUE LOW requires a named source explicitly reporting a yearly or all-time low; the detail page discloses the source's scope. Other verdicts use the arithmetic saving: ≥40% strong, 25–39% solid, below 25% routine. Percentages are rounded from prices, never copied from promotional badges.

Dropped: Oura Ring 5 (inaccessible product page), Lenovo Legion 5a (source sale exceeds original), Dell touchscreen laptop and Ninja Slushi (source flags inflated references). None of the starter's eight products is reused.

## Verification

```sh
node serve.ts --port 8093
node test-site.mjs
node capture-shots.mjs
mkdir -p /tmp/bf-out1 /tmp/bf-out2
MAKEFUN_OUTPUT_DIR=/tmp/bf-out1 node main.ts
MAKEFUN_OUTPUT_DIR=/tmp/bf-out2 node main.ts
diff -r /tmp/bf-out1 /tmp/bf-out2
```

The browser tools use the workspace's preinstalled Playwright, with an optional `PLAYWRIGHT_MODULE` override. The test script exercises actual DOM behavior, exact filtered deal sets, every sort order, empty states, detail navigation, mobile overflow, console errors and a strict localhost-only request audit — 21 checks, all passing 27 Nov 2026. Screenshot capture records every request and fails on any external origin; the four screenshots in `screenshots/` are unedited Chromium renders of this site.

## License

MIT. The supplied `vendor/makefun-frontend.ts` is unchanged.
