import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, fontSize, radius, touch } from '../theme';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'outlined';
  size?: 'normal' | 'small';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Nút dùng chung: primary (nền xanh) hoặc outlined (viền). loading thì khóa nút, tránh bấm hai lần. */
export function Button({ title, onPress, variant = 'primary', size = 'normal', loading, disabled, style }: Props) {
  const isPrimary = variant === 'primary';
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        size === 'small' ? styles.small : styles.normal,
        isPrimary ? styles.primary : styles.outlined,
        inactive && styles.disabled,
        pressed && !inactive && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.onPrimary : colors.primary} />
      ) : (
        <Text
          style={[
            styles.text,
            size === 'small' && styles.textSmall,
            { color: isPrimary ? colors.onPrimary : colors.text },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  normal: { minHeight: touch.primary },
  small: { minHeight: touch.small - 8, paddingHorizontal: 14, alignSelf: 'flex-start' },
  primary: { backgroundColor: colors.primary },
  outlined: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  text: { fontSize: fontSize.body, fontWeight: '600' },
  textSmall: { fontSize: fontSize.caption },
});
