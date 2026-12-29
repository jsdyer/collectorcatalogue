**[This section now runs in Collector Catalogue](https://coolcode.ca/collectorcatalogue/mintmarks/).** Run the commands below from `merged/mintmarks/`. Publish through the [host build](../../README.md). The original address remains a permanent shortcut.

# Mint Marks

[Open Mint Marks](https://coolcode.ca/mintmarks/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Pick the 1997 toonie and guess its share of every $100. Flip between the number of coins and their face value, then try the penny in the same year. Open the Mint figures to see the exact totals and the source for each denomination. Look up a coin to compare two years or search Numista separately.
<!-- /coolcode:guide -->

## Try the tray

[Guess the 1997 toonie](https://coolcode.ca/mintmarks/?tray=1997&coin=200&view=play) · [See the breakdown](https://coolcode.ca/mintmarks/?tray=1997&coin=200&view=answer) · [Try the 2021 dime](https://coolcode.ca/mintmarks/?tray=2021&coin=10&view=play) · [Compare quarters in 1991 and 1992](https://coolcode.ca/mintmarks/?coin=25&year=1991&vs=1992)

The Royal Canadian Mint listed 16,942,000 two-dollar coins for 1997. The six selected denominations totalled 637,290,000 coins, so toonies made up 2.66% of the pieces. Multiply each count by its denomination and add the results. Toonies contributed $33,884,000 of $45,062,980 in face value, or $75.19 per $100. Their share of the dollars was much larger than their share of the coins.

Each spot on the count side represents one percentage point of the selected mintages. After the flip, each spot stands for $1 in every $100 of total face value. Labels identify which denomination contributed the share. The drawing rounds by largest remainder, so some small shares have no spots. The calculation and the correct guess use the full counts, with the answer rounded to cents. The other guesses are illustrative. Nothing here estimates the contents of a wallet, surviving coins, production costs or collector prices.

The December 24, 2026 review checked 108 figures against the Mint tables for the [penny](https://www.mint.ca/en/discover/canadian-circulation/1-cent), [nickel](https://www.mint.ca/en/discover/canadian-circulation/5-cents), [dime](https://www.mint.ca/en/discover/canadian-circulation/10-cents), [quarter](https://www.mint.ca/en/discover/canadian-circulation/25-cents), [dollar](https://www.mint.ca/en/discover/canadian-circulation/1-dollar) and [two dollars](https://www.mint.ca/en/discover/canadian-circulation/2-dollars). These are 21 selected years from 1908 to 2024. Each total includes only those denominations with a figure for that year. The 50-cent piece is outside the selection. Six published zeros are included in the table, leaving 102 positive year and coin pairs to play. Blank entries stay missing. Annual counts can include multiple designs.

The address uses `tray` for the year, `coin` for the value in cents and `view=play`, `view=answer` or `view=count` for the question, dollars or count side. Copy link shares the current view without the guess. The game needs no Numista requests. Calculations stay in the browser. Loading a link sends its public selection to the site.

## Download the figures

[Download mintages.csv](https://coolcode.ca/mintmarks/mintages.csv) for all 108 selected Mint counts. Each row identifies the year, denomination in cents, circulation count, exact total face value in Canadian dollars and the source page. Match the year to the mintage table on that page. Missing observations have no row. The file includes published zeros and excludes 50-cent pieces and all Numista results. The download is free and uses no lookup quota.

## Look up a coin

Select a denomination in the tray or the Coin menu. Choose a second sample year to see the exact difference in circulation counts. Swap years to reverse the comparison. The address retains the second year in `vs` when available. A published zero remains comparable. This uses the bundled figures without contacting Numista.

## Expand or customize

Add selected, independently checked circulation counts to `web/coins.mjs` with the denomination and original Mint link. Use the row for the exact year and the circulation figure published by the Mint. The game derives the menu and rounds from those rows. Years with fewer than two positive denominations stay available only in the mintage chart. Change the opening pairs in `features` in `web/tray-model.mjs`. Additional pairs work independently of the opening list. If adding a new denomination, review its label, colours, coverage text and source. Update this guide, `web/index.html` and `tool.json` after checking new rows. Keep missing years absent and explicit zeroes intact. Review the date and cite the source. Avoid wholesale copying. After editing the Mint rows, run `node scripts/mintages.mjs` from the repository root and commit `web/mintages.csv` with the source changes. The Node tests compare the published bytes with the generator, and the offline build copies the file into `dist/`. Review the denomination and source checks in the generator when expanding coverage. Keep the CoolCode dataset directory entry in sync.

The shared coolcode-visitor-api Worker handles individual Numista searches. Set NUMISTA_API_KEY there as an encrypted secret. Keep results transient, visibly credited with an N# and excluded from exports, analytics and caches. No Numista catalogue data is bundled. The personal catalogue link carries only our independent year and denomination. To change quotas or serving behaviour review the current agreement and the Worker implementation before deployment.

## Check and publish

Run `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs` and `python3 scripts/build.py`. Install the browser requirements and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push reviewed changes to main. GitHub Actions tests and publishes dist to Pages. No scheduled data import is needed. The shared CoolCode counter records page visits. Keep private inputs out of issue reports.
