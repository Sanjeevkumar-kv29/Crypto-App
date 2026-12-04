import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ConnectionStatus } from '../types/market';
import { colors } from '../theme/colors';

const LABEL: Record<ConnectionStatus, string> = {
  connected: 'WebSocket connected · Live updates active',
  connecting: 'Connecting to WebSocket…',
  reconnecting: 'Reconnecting…',
  disconnected: 'WebSocket disconnected',
};

function ConnectionBadgeComponent({ status }: { status: ConnectionStatus }) {
  const dot =
    status === 'connected'
      ? colors.badgeOk
      : status === 'disconnected'
        ? colors.badgeErr
        : colors.badgeWarn;

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text style={styles.text}>{LABEL[status]}</Text>
    </View>
  );
}

export const ConnectionBadge = memo(ConnectionBadgeComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 12, color: colors.textMuted },
});
