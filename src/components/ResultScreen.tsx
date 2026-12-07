import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize, spacing } from '../theme';
import { Button } from './Button';
import { AppLogo } from './AppLogo';

type Action = { title: string; onPress: () => void };

/** Màn kết quả theo mẫu F1.4: biểu tượng, tiêu đề, mô tả, nút chính và nút phụ */
export function ResultScreen({
  title,
  description,
  primary,
  secondary,
  variant = 'success',
}: {
  title: string;
  description?: string;
  primary: Action;
  secondary?: Action;
  variant?: 'success' | 'danger';
}) {
  const ok = variant === 'success';
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.logo}>
        <AppLogo />
      </View>
      <View style={styles.center}>
        <View style={[styles.icon, { backgroundColor: ok ? colors.primary : colors.tagDangerText }]}>
          <Ionicons name={ok ? 'checkmark' : 'close'} size={34} color={colors.onPrimary} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.desc}>{description}</Text> : null}
      </View>
      <View style={styles.actions}>
        <Button title={primary.title} onPress={primary.onPress} />
        {secondary ? <Button title={secondary.title} variant="outlined" onPress={secondary.onPress} /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, padding: spacing.screen },
  logo: { alignItems: 'flex-end' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: fontSize.largeTitle, fontWeight: '700', color: colors.text, marginTop: spacing.lg },
  desc: { fontSize: fontSize.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },
  actions: { gap: 10 },
});
