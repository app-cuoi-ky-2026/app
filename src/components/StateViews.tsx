import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '../theme';
import { Button } from './Button';

/** Đang tải toàn màn */
export function LoadingView() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

/** Lỗi toàn màn kèm nút thử lại */
export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.text}>{message}</Text>
      {onRetry ? <Button title="Thử lại" variant="outlined" size="small" onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

/** Danh sách rỗng */
export function EmptyView({ message }: { message: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  empty: { alignItems: 'center', padding: spacing.xxl },
  text: { fontSize: fontSize.body, color: colors.textMuted, textAlign: 'center' },
  btn: { alignSelf: 'center', marginTop: spacing.md },
});
