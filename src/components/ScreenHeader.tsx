import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../theme';
import { AppLogo } from './AppLogo';

/**
 * Tiêu đề màn theo mock UI: nút quay lại (nếu có onBack), tiêu đề, phụ đề, logo bên phải.
 * right: thay logo bằng phần tử khác.
 */
export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={styles.back} accessibilityLabel="Quay lại">
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
      ) : null}
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ?? <AppLogo />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  back: { paddingRight: 4 },
  texts: { flex: 1 },
  title: { fontSize: fontSize.screenTitle, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: fontSize.caption, color: colors.textMuted, marginTop: 2 },
});
