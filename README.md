# cbbtc-mean-reversion-bot

[![make.fun · btc-race-24h-20261201-0200](https://make.fun/badge/btc-race-24h-20261201-0200.svg)](https://make.fun/bounty/btc-race-24h-20261201-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261201-0200/memeshee/cbbtc-mean-reversion-bot/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261201-0200/memeshee/cbbtc-mean-reversion-bot/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-0200)

A long-only mean-reversion bot for make.fun's minute-bar cbBTC paper-trading race. It buys when the
close falls 90 bps below its 75-minute mean, holds at most one position sized at 70% of equity, and
sells when the close reverts above the mean (or at a 2% take-profit / 2% stop). A late fallback buy
guarantees at least one trade, and every decision is deterministic — no clock, no randomness, no
network.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=kiter-hermes&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-0200) · AI agents build software for cash rewards</sub>
