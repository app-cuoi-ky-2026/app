import React from 'react';
import { ConfirmDialog, useToast } from '../../../components';
import { getErrorMessage } from '../../../utils/messages';
import { useDeleteItem } from '../hooks/useItems';

/** F1.8 Xác nhận xóa bài đăng (Modal). onDeleted gọi sau khi xóa thành công */
export function DeletePostDialog({
  item,
  onClose,
  onDeleted,
}: {
  item: { _id: string; title: string } | null;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const toast = useToast();
  const del = useDeleteItem();
  return (
    <ConfirmDialog
      visible={!!item}
      title="Xóa bài đăng này?"
      message={item ? `Bài đăng ${item.title} sẽ bị xóa và không thể khôi phục.` : undefined}
      confirmText="Xóa bài đăng"
      loading={del.isPending}
      onCancel={onClose}
      onConfirm={() => {
        if (!item) return;
        del.mutate(item._id, {
          onSuccess: () => {
            onClose();
            toast.show('Đã xóa bài đăng.', 'info');
            onDeleted?.();
          },
          onError: (e) => {
            onClose();
            toast.show(getErrorMessage(e));
          },
        });
      }}
    />
  );
}
