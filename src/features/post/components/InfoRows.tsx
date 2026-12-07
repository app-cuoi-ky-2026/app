import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components';
import { colors, fontSize } from '../../../theme';

/** Thẻ thông tin nhiều dòng "nhãn / giá trị" (Tình trạng, Địa điểm, Mô tả) */
export function InfoRows({ rows, footer }: { rows: { label: string; value?: string | null }[]; footer?: string }) {
  return (
    <Card style={styles.card}>
      {rows
        .filter((r) => r.value)
        .map((r) => (
          <View key={r.label}>
            <Text style={styles.label}>{r.label}</Text>
            <Text style={styles.value}>{r.value}</Text>
          </View>
        ))}
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  label: { fontSize: fontSize.caption, color: colors.textMuted },
  value: { fontSize: fontSize.body, color: colors.text, fontWeight: '600' },
  footer: { fontSize: fontSize.caption, color: colors.textMuted, marginTop: 4 },
});
