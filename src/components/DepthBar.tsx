import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

function DepthBarComponent({
  percent,
  side,
}: {
  percent: number;
  side: 'bid' | 'ask';
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.bar,
        {
          width: `${Math.max(0, Math.min(100, percent))}%`,
          backgroundColor:
            side === 'bid' ? colors.positiveSoft : colors.negativeSoft,
        },
      ]}
    />
  );
}

export const DepthBar = memo(DepthBarComponent);

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, bottom: 0, right: 0 },
});
