import React from 'react';
import { ConfirmDialog, useToast } from '../../../components';
import { GiftRequest } from '../../../types/models';
import { getErrorMessage } from '../../../utils/messages';
import { useItem } from '../../post/hooks/useItems';
import { useAcceptRequest } from '../hooks/useRequests';

/** Nội dung hộp thoại; chỉ được tạo khi có yêu cầu để lấy số yêu cầu còn lại của bài */
function AcceptBody({
  request,
  onClose,
  onAccepted,
}: {
  request: GiftRequest;
  onClose: () => void;
  onAccepted?: () => void;
}) {
  const toast = useToast();
  const accept = useAcceptRequest();
  const { data: item } = useItem(request.itemId);

  // Số yêu cầu đang chờ của bài, trừ đi yêu cầu được chọn
  const others = Math.max((item?.pendingRequestCount ?? 1) - 1, 0);
  const name = request.requester?.fullname;
  const message =
    others > 0
      ? `Bài đăng sẽ bị khóa, ${others} yêu cầu còn lại tự động bị từ chối và hệ thống tạo giao dịch ở trạng thái Chờ bàn giao.`
      : 'Bài đăng sẽ bị khóa và hệ thống tạo giao dịch ở trạng thái Chờ bàn giao.';

  return (
    <ConfirmDialog
      visible
      title={name ? `Chọn ${name} làm người nhận?` : 'Chọn người này làm người nhận?'}
      message={message}
      confirmText="Xác nhận"
      cancelText="Hủy"
      loading={accept.isPending}
      onCancel={onClose}
      onConfirm={() =>
        accept.mutate(request._id, {
          onSuccess: () => {
            onClose();
            toast.show('Đã chấp nhận yêu cầu.', 'info');
            onAccepted?.();
          },
          onError: (err) => {
            onClose();
            toast.show(getErrorMessage(err));
          },
        })
      }
    />
  );
}

/** F2.8 Hộp thoại xác nhận chấp nhận yêu cầu (Modal). request = null thì không hiện */
export function AcceptRequestDialog({
  request,
  onClose,
  onAccepted,
}: {
  request: GiftRequest | null;
  onClose: () => void;
  onAccepted?: () => void;
}) {
  if (!request) return null;
  return <AcceptBody request={request} onClose={onClose} onAccepted={onAccepted} />;
}
