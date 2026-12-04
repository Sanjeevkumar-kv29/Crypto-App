import React, { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

function FavoriteButtonComponent({
  active,
  onPress,
  testID,
}: {
  active: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable testID={testID} onPress={onPress} hitSlop={10}>
      <Text style={[styles.star, { color: active ? colors.star : colors.textSoft }]}>
        {active ? '★' : '☆'}
      </Text>
    </Pressable>
  );
}

export const FavoriteButton = memo(FavoriteButtonComponent);

const styles = StyleSheet.create({
  star: { fontSize: 22, width: 28, textAlign: 'center' },
});
