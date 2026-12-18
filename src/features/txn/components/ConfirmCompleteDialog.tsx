import React from 'react';
import { ConfirmDialog } from '../../../components';

/** F4.5 Hộp thoại xác nhận đã bàn giao xong */
export function ConfirmCompleteDialog({
  visible,
  loading,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <ConfirmDialog
      visible={visible}
      title="Xác nhận đã bàn giao xong?"
      message="Sau khi xác nhận, giao dịch không thể hủy. Nếu đối phương không xác nhận trong 24 giờ, bạn được quyền hoàn tất giao dịch."
      confirmText="Xác nhận hoàn thành"
      cancelText="Quay lại"
      loading={loading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
