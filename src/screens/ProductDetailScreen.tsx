import React, { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getSymbolMeta } from '../config/env';
import { ConnectionBadge } from '../components/ConnectionBadge';
import { FavoriteButton } from '../components/FavoriteButton';
import { FrequencyControl } from '../components/FrequencyControl';
import { MiniPriceChart } from '../components/MiniPriceChart';
import { Orderbook } from '../components/Orderbook';
import { TradesList } from '../components/TradesList';
import { useCandles } from '../hooks/useCandles';
import { useConnectionStatus } from '../hooks/useConnectionStatus';
import { useFavorites } from '../hooks/useFavorites';
import { useOrderbook } from '../hooks/useOrderbook';
import { useSingleTicker } from '../hooks/useTicker';
import { useTrades } from '../hooks/useTrades';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import {
  formatChangePercent,
  formatFundingRate,
  formatUsd,
  formatVolume,
  isPositiveChange,
} from '../utils/format';
import { styles } from './ProductDetailScreen.styles';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export function ProductDetailScreen({ route }: Props) {
  const { symbol } = route.params;
  const meta = getSymbolMeta(symbol);
  const stacked = useWindowDimensions().width < 720;

  const status = useConnectionStatus();
  const ticker = useSingleTicker(symbol);
  const orderbook = useOrderbook(symbol);
  const trades = useTrades(symbol);
  const candles = useCandles(symbol);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [freqError, setFreqError] = useState<string | null>(null);

  const up = ticker ? isPositiveChange(ticker.ltp_change_24h) : true;
  const metrics = ticker
    ? [
        ['Mark Price', formatUsd(ticker.mark_price)],
        ['24H High', formatUsd(ticker.high)],
        ['24H Low', formatUsd(ticker.low)],
        ['24H Volume', formatVolume(ticker.volume)],
        ['Funding Rate', formatFundingRate(ticker.funding_rate)],
      ]
    : [
        ['Mark Price', '—'],
        ['24H High', '—'],
        ['24H Low', '—'],
        ['24H Volume', '—'],
        ['Funding Rate', '—'],
      ];

  return (
    <ScrollView
      style={styles.safe}
      contentContainerStyle={styles.content}
      nestedScrollEnabled
      testID="product-detail-screen">
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.symbol}>{symbol}</Text>
            <Text style={styles.subtitle}>
              {ticker?.description || meta?.description || meta?.name || ''}
            </Text>
          </View>
          <FavoriteButton
            testID={`detail-favorite-${symbol}`}
            active={isFavorite(symbol)}
            onPress={() => toggleFavorite(symbol)}
          />
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.lastPrice}>
            {ticker ? formatUsd(ticker.close) : '—'}
          </Text>
          <Text style={[styles.change, { color: up ? colors.positive : colors.negative }]}>
            {ticker ? formatChangePercent(ticker.ltp_change_24h) : '—'}
          </Text>
        </View>

        <View style={styles.metrics}>
          {metrics.map(([label, value]) => (
            <View key={label} style={styles.metric}>
              <Text style={styles.metricLabel}>{label}</Text>
              <Text style={styles.metricValue}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.marketData, stacked && styles.marketDataStacked]}>
          <View style={stacked ? styles.full : styles.half}>
            <Orderbook
              bids={orderbook.bids}
              asks={orderbook.asks}
              spread={orderbook.spread}
            />
          </View>
          <View style={stacked ? styles.full : styles.half}>
            <TradesList trades={trades} />
          </View>
        </View>

        <MiniPriceChart candles={candles} />
        <ConnectionBadge status={status} />
        <FrequencyControl
          onError={msg => setFreqError(msg)}
        />
        {freqError ? (
          <Text style={styles.error} testID="freq-error">
            {freqError}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}
