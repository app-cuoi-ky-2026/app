import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, fontSize, spacing } from '../theme';
import { ScreenHeader } from './ScreenHeader';

/**
 * Màn trống đúng tên do Thành viên 1 tạo sẵn để điều hướng chạy được ngay.
 * Chủ màn thay toàn bộ file màn hình bằng nội dung thật.
 */
export function PlaceholderScreen({ title, code, owner }: { title: string; code: string; owner: string }) {
  const navigation = useNavigation();
  const route = useRoute();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={title} onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined} />
      <View style={styles.body}>
        <Text style={styles.code}>{code}</Text>
        <Text style={styles.text}>Màn hình đang được {owner} xây dựng.</Text>
        {route.params ? <Text style={styles.params}>Tham số: {JSON.stringify(route.params)}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: 8 },
  code: { fontSize: fontSize.largeTitle, fontWeight: '700', color: colors.primary },
  text: { fontSize: fontSize.body, color: colors.textMuted, textAlign: 'center' },
  params: { fontSize: fontSize.caption, color: colors.textMuted },
});
