import { StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 12 },
  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerText: { flex: 1, paddingRight: 8 },
  symbol: { fontSize: 24, fontWeight: '800', color: colors.text },
  subtitle: { marginTop: 4, fontSize: 13, color: colors.textMuted },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    marginTop: 16,
  },
  lastPrice: { fontSize: 28, fontWeight: '800', color: colors.text },
  change: { fontSize: 16, fontWeight: '700' },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    gap: 12,
  },
  metric: { minWidth: '30%', flexGrow: 1 },
  metricLabel: {
    fontSize: 11,
    color: colors.textSoft,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  metricValue: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  marketData: { flexDirection: 'row', gap: 16, marginTop: 20 },
  marketDataStacked: { flexDirection: 'column' },
  half: { flex: 1 },
  full: { width: '100%' },
  error: { marginTop: 8, color: colors.negative, fontSize: 12 },
});
