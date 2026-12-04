import React, { memo } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';

function SearchBarComponent({
  value,
  onChangeText,
  placeholder = 'Search by name or symbol...',
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.wrap}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSoft}
        autoCapitalize="characters"
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={styles.input}
        testID="search-input"
      />
    </View>
  );
}

export const SearchBar = memo(SearchBarComponent);

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: colors.bg,
    borderColor: colors.border,
    color: colors.text,
  },
});
