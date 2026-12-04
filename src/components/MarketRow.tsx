import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SymbolMeta, TickerMessage } from '../types/market';
import {
  formatChangePercent,
  formatUsd,
  formatVolume,
  isPositiveChange,
} from '../utils/format';
import { colors } from '../theme/colors';
import { FavoriteButton } from './FavoriteButton';

type Props = {
  meta: SymbolMeta;
  ticker?: TickerMessage;
  favorited: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
};

function MarketRowComponent({
  meta,
  ticker,
  favorited,
  onToggleFavorite,
  onPress,
}: Props) {
  const up =
    ticker?.ltp_change_24h != null
      ? isPositiveChange(ticker.ltp_change_24h)
      : true;

  return (
    <Pressable
      testID={`market-row-${meta.id}`}
      onPress={onPress}
      style={styles.row}>
      <FavoriteButton
        testID={`favorite-${meta.id}`}
        active={favorited}
        onPress={onToggleFavorite}
      />
      <View style={styles.symbolCol}>
        <Text style={styles.symbol}>{meta.id}</Text>
        <Text style={styles.name}>{meta.name}</Text>
      </View>
      <Text style={styles.price}>{ticker ? formatUsd(ticker.close) : '—'}</Text>
      <Text style={[styles.change, { color: up ? colors.positive : colors.negative }]}>
        {ticker ? formatChangePercent(ticker.ltp_change_24h) : '—'}
      </Text>
      <Text style={styles.volume}>
        {ticker ? formatVolume(ticker.volume) : '—'}
      </Text>
    </Pressable>
  );
}

export const MarketRow = memo(MarketRowComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 6,
  },
  symbolCol: { flex: 1.4 },
  symbol: { fontSize: 14, fontWeight: '700', color: colors.text },
  name: { fontSize: 12, marginTop: 2, color: colors.textMuted },
  price: {
    flex: 1.1,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  change: { flex: 0.9, textAlign: 'right', fontSize: 13, fontWeight: '600' },
  volume: {
    flex: 0.7,
    textAlign: 'right',
    fontSize: 12,
    color: colors.textMuted,
  },
});
