import React, { memo, useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { CandlePoint } from '../types/market';
import { colors } from '../theme/colors';

const H = 120;
const SLOT = 14;
const BODY = 7;

type Props = { candles: CandlePoint[] };

function MiniPriceChartComponent({ candles }: Props) {
  const scrollRef = useRef<ScrollView>(null);

  const bars = useMemo(() => {
    if (!candles.length) {
      return null;
    }
    let min = Infinity;
    let max = -Infinity;
    for (const c of candles) {
      min = Math.min(min, c.low);
      max = Math.max(max, c.high);
    }
    const span = max - min || 1;
    const y = (p: number) => ((max - p) / span) * H;

    return candles.map(c => {
      const openY = y(c.open);
      const closeY = y(c.close);
      return {
        start: c.start,
        up: c.close >= c.open,
        wickTop: y(c.high),
        wickH: Math.max(1, y(c.low) - y(c.high)),
        bodyTop: Math.min(openY, closeY),
        bodyH: Math.max(2, Math.abs(closeY - openY)),
      };
    });
  }, [candles]);

  useEffect(() => {
    if (bars?.length) {
      requestAnimationFrame(() =>
        scrollRef.current?.scrollToEnd({ animated: true }),
      );
    }
  }, [bars?.length]);

  return (
    <View style={styles.wrap} testID="mini-price-chart">
      <Text style={styles.title}>Candlesticks (live)</Text>
      {!bars ? (
        <Text style={styles.empty}>Waiting for candle data…</Text>
      ) : (
        <ScrollView
          ref={scrollRef}
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          showsHorizontalScrollIndicator
          style={styles.scroller}
          contentContainerStyle={styles.row}>
          {bars.map((c, i) => {
            const tint = c.up ? colors.positive : colors.negative;
            return (
              <View key={`${c.start}-${i}`} style={styles.slot}>
                <View
                  style={[
                    styles.wick,
                    { top: c.wickTop, height: c.wickH, backgroundColor: tint },
                  ]}
                />
                <View
                  style={[
                    styles.body,
                    { top: c.bodyTop, height: c.bodyH, backgroundColor: tint },
                  ]}
                />
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

export const MiniPriceChart = memo(MiniPriceChartComponent);

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  empty: {
    fontSize: 12,
    paddingVertical: 20,
    textAlign: 'center',
    color: colors.textSoft,
  },
  scroller: { height: H },
  row: { height: H, flexDirection: 'row', paddingRight: 8 },
  slot: { width: SLOT, height: H },
  wick: {
    position: 'absolute',
    left: (SLOT - 1) / 2,
    width: 1,
    borderRadius: 1,
  },
  body: {
    position: 'absolute',
    left: (SLOT - BODY) / 2,
    width: BODY,
    borderRadius: 1,
  },
});
