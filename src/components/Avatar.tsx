import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { resolveImageUrl } from '../utils/format';

/** Chữ cái đầu của tên cuối, ví dụ "Nguyễn Văn Minh" → "M" */
function initial(name?: string | null): string {
  const last = (name ?? '').trim().split(/\s+/).pop() ?? '';
  return last.charAt(0).toUpperCase() || '?';
}

/** Ảnh đại diện tròn; chưa có ảnh thì hiện chữ cái đầu của tên */
export function Avatar({ name, url, size = 40 }: { name?: string | null; url?: string | null; size?: number }) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  const src = resolveImageUrl(url);
  if (src) return <Image source={{ uri: src }} style={[styles.base, box]} />;
  return (
    <View style={[styles.base, styles.fallback, box]}>
      <Text style={[styles.text, { fontSize: size * 0.42 }]}>{initial(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.placeholder },
  fallback: { backgroundColor: colors.tagGiftBg, alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.tagGiftText, fontWeight: '700' },
});
