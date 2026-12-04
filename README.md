# Crypto Price Tracker

React Native (CLI) + TypeScript + Yarn take-home. Live crypto markets from a **local mock WebSocket server** — no external APIs.

---

## Requirements checklist

### Core

| Requirement | Status |
|---|---|
| Markets list with live ticker (symbol, last, 24h change) | Done |
| Search / filter by name or symbol | Done |
| Detail: mark, last, volume, high/low, funding | Done |
| Orderbook top 10 + depth bars | Done |
| Recent trades (~25) with side, time, highlight | Done |
| Favorites + persistence (AsyncStorage) | Done |
| Clean WS subscribe / unsubscribe / reconnect | Done |
| Connection status UI | Done |
| TypeScript | Done |

### Bonus

| Bonus | Status |
|---|---|
| Stress Test Mode (Normal / Fast / Extreme) | Done |
| High-frequency performance (rAF, slice, memo, caps) | Done |
| Candlestick mini chart (live OHLC from `candlestick_1m`) | Done |
| Unit tests (Jest) | Done |
| Mobile-friendly / responsive layout | Done |

---

## How it works

1. Start the **mock server** on your machine (`:8080` WebSocket, `:3000` intervals API).
2. Open the app — one shared `WsManager` connects and stays alive.
3. **Markets** subscribes to tickers for all symbols; search and favorites work offline of the socket.
4. **Detail** adds orderbook + trades + candlesticks for one symbol and exposes stress-test presets.
5. Leaving a screen unsubscribes. On disconnect, the client reconnects and re-subscribes.

```text
Mock server --WS--> WsManager --> hooks --> screens
Mock server <--HTTP /intervals-- FrequencyControl
```

---

## Quick start

```bash
yarn install
yarn server:install

# Terminal 1 — keep running
yarn server

# Terminal 2
yarn start

# Terminal 3
yarn android   # also sets adb reverse for localhost
# or
yarn ios
```

If prices stay “—” / status reconnects: ensure `yarn server` is up, then `yarn server:ports` (Android) and reload.

Physical device: set LAN IP in `src/config/env.ts` (`LAN_HOST_OVERRIDE`).

### Reviewer path

1. Markets prices update on Normal.
2. Search + Favorites + star survive reload.
3. Open a symbol → orderbook + trades + candlesticks live; connection badge green.
4. Stress **Fast / Extreme** — UI stays usable; return to **Normal**.

---

## Stress-test optimizations

- `requestAnimationFrame` batching in ticker / orderbook / trades / candles hooks
- Orderbook sliced to **10** levels (server sends 500)
- Trades capped at **25**
- Candles sampled into short OHLC bars (~2s) so the chart fills during a session (server 1m candles only roll once per minute)
- `React.memo` on hot list/row components
- Fixed row heights + width-% depth bars
- Single shared WebSocket with ref-counted subscriptions

---

## Layout

```text
src/screens/       Markets + Product Detail (+ .styles.ts)
src/components/    UI (orderbook, trades, chart, …)
src/hooks/         channel + favorites hooks
src/ws/            WsManager
src/theme/         color tokens
src/api/           stress intervals
server/            mock WebSocket server
__tests__/         Jest
```

Channels: `v2/ticker`, `l2_orderbook`, `all_trades`, `candlestick_1m` — see [`server/README.md`](server/README.md).

---

## Tests

```bash
yarn test
yarn test:coverage
```

---

## Scripts

| Command | Purpose |
|---|---|
| `yarn server` | Mock WS + intervals API |
| `yarn server:ports` | Android `adb reverse` 8080/3000 |
| `yarn start` | Metro |
| `yarn android` / `yarn ios` | Run app |
| `yarn test` / `yarn test:coverage` | Jest |

---

## If I had more time

- Detox smoke for connect → list → detail
- Historical candle backfill + zoomable chart library
