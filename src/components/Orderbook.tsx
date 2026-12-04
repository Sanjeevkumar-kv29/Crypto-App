import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { DepthLevel } from '../types/market';
import { formatPrice, formatSize } from '../utils/format';
import { colors } from '../theme/colors';
import { DepthBar } from './DepthBar';

type Props = {
  bids: DepthLevel[];
  asks: DepthLevel[];
  spread: { absolute: number; percent: number } | null;
};

function LevelRow({ level, side }: { level: DepthLevel; side: 'bid' | 'ask' }) {
  return (
    <View style={styles.level}>
      <DepthBar percent={level.depthPercent} side={side} />
      <Text
        style={[
          styles.cell,
          styles.price,
          { color: side === 'bid' ? colors.positive : colors.negative },
        ]}>
        {formatPrice(level.price)}
      </Text>
      <Text style={[styles.cell, styles.size]}>{formatSize(level.size)}</Text>
      <Text style={[styles.cell, styles.total, { color: colors.textMuted }]}>
        {formatSize(level.total)}
      </Text>
    </View>
  );
}

function OrderbookComponent({ bids, asks, spread }: Props) {
  return (
    <View style={styles.box} testID="orderbook">
      <Text style={styles.title}>Orderbook</Text>
      <View style={styles.header}>
        <Text style={[styles.head, styles.price]}>Price</Text>
        <Text style={[styles.head, styles.size]}>Size</Text>
        <Text style={[styles.head, styles.total]}>Total</Text>
      </View>
      {asks.map(l => (
        <LevelRow key={`a-${l.price}-${l.size}`} level={l} side="ask" />
      ))}
      <Text style={styles.spread}>
        {spread
          ? `Spread: $${spread.absolute.toFixed(2)} (${spread.percent.toFixed(3)}%)`
          : 'Spread: —'}
      </Text>
      {bids.map(l => (
        <LevelRow key={`b-${l.price}-${l.size}`} level={l} side="bid" />
      ))}
    </View>
  );
}

export const Orderbook = memo(OrderbookComponent);

const styles = StyleSheet.create({
  box: { flex: 1, minWidth: 0 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
    color: colors.text,
  },
  header: { flexDirection: 'row', marginBottom: 4 },
  head: { fontSize: 11, fontWeight: '600', color: colors.textSoft },
  level: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cell: { fontSize: 11, fontVariant: ['tabular-nums'], color: colors.text },
  price: { flex: 1.2 },
  size: { flex: 1, textAlign: 'right' },
  total: { flex: 1, textAlign: 'right' },
  spread: {
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
