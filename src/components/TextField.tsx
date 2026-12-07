import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, fontSize, radius } from '../theme';

/** Ô nhập có nhãn (thêm dấu * nếu bắt buộc) và dòng lỗi */
export function TextField({
  label,
  required,
  error,
  multiline,
  style,
  ...rest
}: TextInputProps & { label?: string; required?: boolean; error?: string | null }) {
  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? ' *' : ''}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline, !!error && styles.inputError, style]}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

/** Nhãn của một nhóm trường (dùng cho chip, ảnh) */
export function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <Text style={styles.label}>
      {label}
      {required ? ' *' : ''}
    </Text>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: fontSize.label, fontWeight: '700', color: colors.text },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.control,
    paddingHorizontal: 12,
    fontSize: fontSize.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  multiline: { minHeight: 88, paddingTop: 12, textAlignVertical: 'top' },
  inputError: { borderColor: colors.tagDangerText },
  error: { fontSize: fontSize.caption, color: colors.tagDangerText },
});
