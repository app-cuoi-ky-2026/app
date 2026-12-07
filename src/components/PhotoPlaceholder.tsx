import React from 'react';
import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fontSize } from '../theme';
import { resolveImageUrl } from '../utils/format';

/** Khối xám có chữ "Ảnh" khi chưa có ảnh; có uri thì hiện ảnh */
export function PhotoPlaceholder({
  uri,
  label = 'Ảnh',
  style,
}: {
  uri?: string | null;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const src = resolveImageUrl(uri);
  return (
    <View style={[styles.box, style]}>
      {src ? (
        <Image source={{ uri: src }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <Text style={styles.text}>{label}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.placeholder,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: { color: colors.textMuted, fontSize: fontSize.label },
});
