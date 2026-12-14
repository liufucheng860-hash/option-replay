# Option Replay

**Why didn’t my put recover when the stock did?** Replay three synthetic markets and compare full Black–Scholes repricing with a daily Greeks attribution. No quotes, account, or background service required.

## Run

Open `index.html` in a browser with `engine.js` next to it, or serve this directory as a static site. The slider scrubs the scenario; **Replay** animates it. Turn on **Delta hedge** to compare a discrete hedge with the original long put and set the one-way hedge cost in basis points. Dollars are per option share.

```sh
node test.cjs
node experiment.cjs
```

Both scripts require only Node. The site is buildless and can be served directly by GitHub Pages.

## Reproducible experiment

At each observation, reprice a European put (K=$100, r=3.5%, no dividends, ACT/365). Estimate each day's option P&L with previous-day Delta × ΔS + ½ Gamma × (ΔS)² + Vega × ΔIV + Theta × 1/365. Vega and Theta use volatility as a decimal and time in years. Accumulate the daily estimates and report the residual without attempting to assign it to a single omitted term.

| Scenario | Unhedged exact P&L | Greeks estimate | Exact minus estimate |
| --- | ---: | ---: | ---: |
| Round trip | −$1.026 | −$0.840 | −$0.186 |
| Whipsaw | −$0.447 | −$0.773 | +$0.325 |
| Gap down | +$6.477 | +$8.683 | −$2.206 |

In the round trip, spot returns to $100 but the put drops from $2.704 to $1.678; implied volatility falls from 30% to 24% and time to expiry from 20 to 12 calendar days. The gap scenario shows how large joint price and volatility moves can make a local approximation materially inaccurate. These examples illustrate a mechanism, not empirical estimates of typical error or strategy returns.

The hedge holds minus the model delta between observations and rebalances at each mark, including the final observation. Opening and rebalance costs are applied to signed net P&L; terminal liquidation, financing, and option bid–ask spreads are excluded. It is not an empirical strategy backtest and does not submit orders.

## Matched endpoint experiment

The comparison plots a quiet and a choppy path on the same scale and clock. Both have the same underlying price at entry and at the final observation; implied volatility is 30% at every mark. Rates, strike, and time to expiry match. Hence the final unhedged put mark is identical. Only the sequence of prices, the dynamic hedge holdings, and the resulting transaction costs vary. See `node experiment.cjs` for exact values, or scrub the main timeline to compare interim marks. Each comparison portfolio is always hedged; its own cost control is independent of the original demo.
