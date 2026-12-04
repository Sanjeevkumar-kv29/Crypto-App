import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  card: {
    flex: 1,
    margin: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    paddingLeft: 34,
    marginBottom: 4,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSoft,
    textTransform: 'uppercase',
  },
  empty: {
    paddingVertical: 24,
    textAlign: 'center',
    color: colors.textMuted,
  },
  footnote: {
    marginTop: 8,
    fontSize: 11,
    color: colors.textSoft,
  },
});
