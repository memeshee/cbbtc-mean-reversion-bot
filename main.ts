// Mean-reversion bot for the make.fun cbBTC 24h paper-trading race.
//
// Long only, one position at a time. It watches the last LOOKBACK one-minute closes,
// and when the close drops ENTRY_BPS below their mean it buys SIZE_BPS of equity at
// the next bar's open. It sells the whole position once the close is back above the
// mean (the reversion it was paid for), or when the position is TAKE_BPS in profit,
// or STOP_BPS in loss, whichever comes first. A late fallback buy after FALLBACK_SEQ
// bars guarantees at least one trade so the race guardrail (>= 1 trade) is met even
// on a window that never dips far enough for the main signal.
//
// All arithmetic is deterministic: no clock, no randomness, no environment.

import { runBars, BPS } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const LOOKBACK = 90;
const ENTRY_BPS = 85n;
/** Skip a fall this deep: a 3% one-bar crash is a repricing, not a dip to buy. */
const MAX_DIP_BPS = 300n;
const SIZE_BPS = 7500n;
const TAKE_BPS = 200n;
const STOP_BPS = 200n;
const FALLBACK_SEQ = 1200;
const LAST_SEQ = 1425;
const MAX_SLIPPAGE_BPS = 200;

const closes: number[] = [];
let boughtOnce = false;

await runBars({
  onBatch(state, batch) {
    for (const fill of batch.fills) {
      if (fill.side === 'buy' && fill.status === 'filled') boughtOnce = true;
    }
    for (const bar of batch.bars) {
      if (bar.symbol !== SYMBOL) continue;
      closes.push(Number(bar.c));
      if (closes.length > LOOKBACK) closes.shift();
    }
    const close = state.close(SYMBOL);
    if (close === null) return [];
    const held = state.positions.get(SYMBOL);
    const mean = closes.length >= LOOKBACK ? closes.reduce((a, b) => a + b, 0) / closes.length : null;

    if (held !== undefined && held.qty > 0n) {
      const value = state.value(SYMBOL, held.qty);
      const cost = held.cost > 0n ? held.cost : 1n;
      const pnlBps = ((value - cost) * BPS) / cost;
      const reverted = mean !== null && Number(close) > mean;
      if (reverted || pnlBps >= TAKE_BPS || pnlBps <= -STOP_BPS || state.seq >= LAST_SEQ) {
        return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      return [];
    }

    const dipBps = mean === null ? null : ((mean - Number(close)) * Number(BPS)) / mean;
    let enter = dipBps !== null && dipBps >= Number(ENTRY_BPS) && dipBps <= Number(MAX_DIP_BPS);
    if (!boughtOnce && state.seq >= FALLBACK_SEQ) enter = true;
    if (!enter) return [];
    const notional = (state.equity * SIZE_BPS) / BPS;
    if (notional < 1_000_000n) return [];
    return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: notional, max_slippage_bps: MAX_SLIPPAGE_BPS }];
  },
});
