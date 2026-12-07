import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme';
import { Button } from './Button';

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmText: string;
  cancelText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Hộp thoại xác nhận theo mẫu F1.8: tiêu đề, một dòng giải thích, nút chính và nút phụ */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmText,
  cancelText = 'Hủy',
  loading,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={loading ? undefined : onCancel}>
        <Pressable style={styles.box} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.actions}>
            <Button title={confirmText} onPress={onConfirm} loading={loading} />
            <Button title={cancelText} variant="outlined" onPress={onCancel} disabled={loading} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  box: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.lg },
  title: { fontSize: fontSize.screenTitle - 2, fontWeight: '700', color: colors.text },
  message: { fontSize: fontSize.caption, color: colors.textMuted, marginTop: 6 },
  actions: { gap: 10, marginTop: spacing.lg },
});
