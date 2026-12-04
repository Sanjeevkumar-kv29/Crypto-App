import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export type MarketsTab = 'all' | 'favorites';

const TABS: { id: MarketsTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'favorites', label: '★ Favorites' },
];

function SegmentTabsComponent({
  value,
  onChange,
}: {
  value: MarketsTab;
  onChange: (tab: MarketsTab) => void;
}) {
  return (
    <View style={styles.row}>
      {TABS.map(tab => {
        const on = value === tab.id;
        return (
          <Pressable
            key={tab.id}
            testID={`tab-${tab.id}`}
            onPress={() => onChange(tab.id)}
            style={[
              styles.tab,
              { backgroundColor: on ? colors.tabActive : colors.tabInactive },
            ]}>
            <Text
              style={[
                styles.label,
                { color: on ? colors.onPrimary : colors.textMuted },
              ]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const SegmentTabs = memo(SegmentTabsComponent);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  label: { fontSize: 13, fontWeight: '600' },
});
