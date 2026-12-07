import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius } from '../theme';

/** Loại màu của nhãn theo bảng màu 4.1 */
export type TagKind = 'gift' | 'trade' | 'pending' | 'danger' | 'neutral';

const palette: Record<TagKind, { bg: string; fg: string }> = {
  gift: { bg: colors.tagGiftBg, fg: colors.tagGiftText },
  trade: { bg: colors.tagTradeBg, fg: colors.tagTradeText },
  pending: { bg: colors.tagPendingBg, fg: colors.tagPendingText },
  danger: { bg: colors.tagDangerBg, fg: colors.tagDangerText },
  neutral: { bg: colors.border, fg: colors.textMuted },
};

/** Nhãn bo tròn: truyền kind (màu) và label (chữ). Gợi ý kind cho từng trạng thái ở utils/tags.ts */
export function StatusTag({ kind, label }: { kind: TagKind; label: string }) {
  const c = palette[kind];
  return (
    <View style={[styles.tag, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  text: { fontSize: fontSize.label, fontWeight: '700' },
});
