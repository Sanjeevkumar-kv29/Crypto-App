# Crypto Price Tracker

React Native (CLI) + TypeScript + Yarn. The app talks to the local mock WebSocket server that ships inside `server/` — no third-party market APIs.

---

## Getting started (from the ZIP)

You’ll need Node 22+, Yarn, and either an Android emulator or an iOS simulator. Android also needs `adb` available in your PATH.

Unzip, then install both the app and the mock server:

```bash
cd Crypto
yarn install
yarn server:install
```

Open three terminals from the project root.

**1. Mock server** (leave this running)

```bash
yarn server
```

It listens on `8080` for WebSocket and `3000` for the stress-test intervals API.

**2. Metro**

```bash
yarn start
```

**3. Launch the app**

```bash
yarn android   # also sets adb reverse so localhost works on the emulator
# or
yarn ios
```

Once it’s up: markets should tick live, search and favorites should work, and opening a symbol should show orderbook, recent trades, and a small candlestick chart. On the detail screen you can switch Normal / Fast / Extreme to change how hard the mock server pushes updates.

### If something looks stuck

- Prices stuck on “—” or the badge says reconnecting → make sure `yarn server` is still up. On Android, run `yarn server:ports` and reload the app.
- Using a real phone instead of an emulator → put your machine’s LAN IP in `src/config/env.ts` (`LAN_HOST_OVERRIDE`).
- Port already in use → free `8080` / `3000` and restart the server.

```bash
yarn test
```

---

## What’s covered

**Core:** live markets list, search, product detail (mark / last / high / low / volume / funding), orderbook top 10 with depth bars, recent trades with highlight, favorites via AsyncStorage, connection status, clean subscribe / unsubscribe / reconnect, TypeScript.

**Extras:** Normal / Fast / Extreme stress mode, performance work under high update rates (rAF batching, slicing, memo, caps), candlestick mini chart from `candlestick_1m`, Jest tests, basic responsive layout.

---

## Rough architecture

One shared `WsManager` owns the socket. Screens pull data through hooks (`useTicker`, `useOrderbook`, `useTrades`, `useCandles`, …). Leaving a screen drops the subscription. Stress presets hit `POST /intervals` on the mock server.

```text
Mock server --WS--> WsManager --> hooks --> screens
Mock server <--HTTP /intervals-- FrequencyControl
```

Channels used: `v2/ticker`, `l2_orderbook`, `all_trades`, `candlestick_1m` (see `server/README.md`).

A few notes on the high-frequency path: updates are coalesced with `requestAnimationFrame`, orderbook is cut to 10 levels, trades are capped at 25, and candles are sampled into short OHLC bars so the chart fills during a session instead of waiting a full minute per bar.

---

## Folder map

```text
src/screens/       Markets + Product Detail (+ separate style files)
src/components/    orderbook, trades, chart, etc.
src/hooks/         WS + favorites hooks
src/ws/            WsManager
src/theme/         colors
src/api/           stress intervals
server/            mock WebSocket server
__tests__/         Jest
```

Useful scripts: `yarn server`, `yarn server:ports`, `yarn start`, `yarn android` / `yarn ios`, `yarn test`.

---

## If I had more time

I’d add a Detox smoke path (connect → list → detail) and a richer candle chart with history / zoom.
