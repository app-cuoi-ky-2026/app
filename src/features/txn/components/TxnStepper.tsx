import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { TxnStatus } from '../../../types/enums';

const STEPS = [
  { status: TxnStatus.WAITING_HANDOVER, label: 'Chờ bàn giao' },
  { status: TxnStatus.WAITING_CONFIRM, label: 'Chờ xác nhận' },
  { status: TxnStatus.COMPLETED, label: 'Hoàn thành' },
];

/** Thanh 3 bước của vòng đời giao dịch (đã qua, hiện tại, chưa tới) */
export function TxnStepper({ status }: { status: TxnStatus }) {
  const current = STEPS.findIndex((s) => s.status === status);
  return (
    <View style={styles.row}>
      {STEPS.map((s, i) => (
        <View key={s.status} style={styles.step}>
          <View style={[styles.dot, i < current && styles.done, i === current && styles.now, i > current && styles.todo]} />
          <Text style={[styles.label, i === current && styles.labelNow]}>{s.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  step: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: radius.pill, borderWidth: 2 },
  done: { backgroundColor: colors.textMuted, borderColor: colors.textMuted },
  now: { backgroundColor: colors.primary, borderColor: colors.primary },
  todo: { backgroundColor: 'transparent', borderColor: colors.textMuted },
  label: { fontSize: fontSize.caption, color: colors.textMuted },
  labelNow: { color: colors.primary, fontWeight: '700' },
});