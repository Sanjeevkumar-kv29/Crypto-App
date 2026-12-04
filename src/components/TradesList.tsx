import React, { memo, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { TradeRow } from '../types/market';
import { formatPrice, formatTradeTime } from '../utils/format';
import { colors } from '../theme/colors';

const TAPE_H = 240;

function TradeItem({ item }: { item: TradeRow }) {
  const [hot, setHot] = useState(Boolean(item.isNew));

  useEffect(() => {
    if (!item.isNew) {
      setHot(false);
      return;
    }
    setHot(true);
    const t = setTimeout(() => setHot(false), 500);
    return () => clearTimeout(t);
  }, [item.id, item.isNew]);

  const side = item.side === 'buy' ? colors.positive : colors.negative;

  return (
    <View
      style={[styles.row, hot && { backgroundColor: colors.primarySoft }]}
      testID={`trade-${item.id}`}>
      <Text style={[styles.cell, styles.price, { color: side }]}>
        {formatPrice(item.price)}
      </Text>
      <Text style={[styles.cell, styles.size]}>{item.size}</Text>
      <Text style={[styles.cell, styles.side, { color: side }]}>
        {item.side.toUpperCase()}
      </Text>
      <Text style={[styles.cell, styles.time]}>
        {formatTradeTime(item.timestamp)}
      </Text>
    </View>
  );
}

function TradesListComponent({ trades }: { trades: TradeRow[] }) {
  return (
    <View style={styles.box} testID="trades-list">
      <Text style={styles.title}>Recent Trades</Text>
      <View style={styles.header}>
        <Text style={[styles.head, styles.price]}>Price</Text>
        <Text style={[styles.head, styles.size]}>Size</Text>
        <Text style={[styles.head, styles.side]}>Side</Text>
        <Text style={[styles.head, styles.time]}>Time</Text>
      </View>
      <ScrollView
        style={styles.tape}
        nestedScrollEnabled
        showsVerticalScrollIndicator
        bounces={false}>
        {trades.length === 0 ? (
          <Text style={styles.empty}>Waiting for trades…</Text>
        ) : (
          trades.map(t => <TradeItem key={t.id} item={t} />)
        )}
      </ScrollView>
    </View>
  );
}

export const TradesList = memo(TradesListComponent);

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
  tape: {
    height: TAPE_H,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    paddingHorizontal: 2,
  },
  cell: { fontSize: 11, fontVariant: ['tabular-nums'], color: colors.text },
  price: { flex: 1.2 },
  size: { flex: 0.8, textAlign: 'right' },
  side: { flex: 0.8, textAlign: 'right', fontWeight: '700' },
  time: { flex: 1, textAlign: 'right', color: colors.textMuted },
  empty: {
    fontSize: 12,
    paddingVertical: 12,
    textAlign: 'center',
    color: colors.textSoft,
  },
});
