import React, { memo, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { PRESET_HINT, setUpdateFrequency } from '../api/intervals';
import type { FrequencyPreset } from '../types/market';
import { colors } from '../theme/colors';

const PRESETS: { id: FrequencyPreset; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Fast' },
  { id: 'extreme', label: 'Extreme' },
];

function FrequencyControlComponent({
  onError,
}: {
  onError?: (message: string | null) => void;
}) {
  const [active, setActive] = useState<FrequencyPreset>('normal');
  const [loading, setLoading] = useState(false);

  const apply = async (preset: FrequencyPreset) => {
    setLoading(true);
    onError?.(null);
    try {
      await setUpdateFrequency(preset);
      setActive(preset);
    } catch (err) {
      onError?.(
        err instanceof Error ? err.message : 'Failed to update frequency',
      );
    } finally {
      setLoading(false);
    }
  };

  // Keep mock server in sync with the selected Normal default on open
  useEffect(() => {
    void apply('normal');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.wrap} testID="frequency-control">
      <Text style={styles.title}>Update frequency (stress test)</Text>
      <Text style={styles.hint}>{PRESET_HINT[active]}</Text>
      <View style={styles.row}>
        {PRESETS.map(p => {
          const on = active === p.id;
          return (
            <Pressable
              key={p.id}
              testID={`freq-${p.id}`}
              disabled={loading}
              onPress={() => void apply(p.id)}
              style={[
                styles.btn,
                {
                  backgroundColor: on ? colors.primary : colors.card,
                  borderColor: on ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.btnText,
                  { color: on ? colors.onPrimary : colors.text },
                ]}>
                {p.label}
              </Text>
            </Pressable>
          );
        })}
        {loading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : null}
      </View>
    </View>
  );
}

export const FrequencyControl = memo(FrequencyControlComponent);

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: colors.stressBg,
    borderColor: colors.stressBorder,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  hint: {
    marginTop: 4,
    marginBottom: 8,
    fontSize: 12,
    color: colors.textMuted,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  btnText: { fontSize: 13, fontWeight: '600' },
});
