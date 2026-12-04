import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ALL_SYMBOL_IDS, SYMBOLS } from '../config/env';
import { ConnectionBadge } from '../components/ConnectionBadge';
import { MarketRow } from '../components/MarketRow';
import { SearchBar } from '../components/SearchBar';
import { SegmentTabs, type MarketsTab } from '../components/SegmentTabs';
import { useConnectionStatus } from '../hooks/useConnectionStatus';
import { useFavorites } from '../hooks/useFavorites';
import { useTicker } from '../hooks/useTicker';
import type { RootStackParamList } from '../navigation/types';
import { styles } from './MarketsScreen.styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Markets'>;

export function MarketsScreen({ navigation }: Props) {
  const [tab, setTab] = useState<MarketsTab>('all');
  const [query, setQuery] = useState('');
  const status = useConnectionStatus();
  const tickers = useTicker(ALL_SYMBOL_IDS);
  const { favorites, isFavorite, toggleFavorite } = useFavorites();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYMBOLS.filter(meta => {
      if (tab === 'favorites' && !favorites.includes(meta.id)) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        meta.id.toLowerCase().includes(q) ||
        meta.name.toLowerCase().includes(q)
      );
    });
  }, [favorites, query, tab]);

  return (
    <SafeAreaView style={styles.safe} testID="markets-screen">
      <View style={styles.card}>
        <Text style={styles.title}>Markets</Text>
        <SegmentTabs value={tab} onChange={setTab} />
        <SearchBar value={query} onChangeText={setQuery} />

        <View style={styles.headerRow}>
          <Text style={[styles.headerCell, { flex: 1.6 }]}>Symbol</Text>
          <Text style={[styles.headerCell, { flex: 1.1, textAlign: 'right' }]}>
            Last
          </Text>
          <Text style={[styles.headerCell, { flex: 0.9, textAlign: 'right' }]}>
            24h
          </Text>
          <Text style={[styles.headerCell, { flex: 0.7, textAlign: 'right' }]}>
            Vol
          </Text>
        </View>

        <ScrollView>
          {filtered.length === 0 ? (
            <Text style={styles.empty} testID="markets-empty">
              {tab === 'favorites'
                ? 'No favorites yet. Tap ★ on a market to save it.'
                : 'No markets match your search.'}
            </Text>
          ) : (
            filtered.map(item => (
              <MarketRow
                key={item.id}
                meta={item}
                ticker={tickers[item.id]}
                favorited={isFavorite(item.id)}
                onToggleFavorite={() => toggleFavorite(item.id)}
                onPress={() =>
                  navigation.navigate('ProductDetail', { symbol: item.id })
                }
              />
            ))
          )}
        </ScrollView>

        <Text style={styles.footnote}>
          Data from mock server · See server/README.md
        </Text>
        <ConnectionBadge status={status} />
      </View>
    </SafeAreaView>
  );
}
