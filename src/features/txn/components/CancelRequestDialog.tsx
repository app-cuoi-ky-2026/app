import React from 'react';
import { ConfirmDialog } from '../../../components';

/** F4.3 Hộp thoại gửi yêu cầu hủy giao dịch (người nhận) */
export function CancelRequestDialog({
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
      title="Gửi yêu cầu hủy giao dịch?"
      message="Người đăng sẽ nhận thông báo. Nếu không phản hồi trong 24 giờ, hệ thống tự động chấp nhận yêu cầu hủy."
      confirmText="Gửi yêu cầu hủy"
      cancelText="Quay lại"
      loading={loading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
