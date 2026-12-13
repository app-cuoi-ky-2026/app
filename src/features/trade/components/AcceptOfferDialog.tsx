import React from 'react';
import { ConfirmDialog, useToast } from '../../../components';
import { Offer } from '../../../types/models';
import { getErrorMessage } from '../../../utils/messages';
import { useAcceptOffer } from '../hooks/useOffers';

/** Hộp thoại xác nhận chấp nhận đề xuất */
export function AcceptOfferDialog({
  offer,
  onClose,
  onAccepted,
}: {
  offer: Offer | null;
  onClose: () => void;
  onAccepted: (txnId: string) => void;
}) {
  const toast = useToast();
  const accept = useAcceptOffer();

  const offererName = offer?.offerer?.fullname;

  return (
    <ConfirmDialog
      visible={!!offer}
      title={offererName ? `Chấp nhận đề xuất của ${offererName}?` : 'Chấp nhận đề xuất này?'}
      message="Hai món đồ sẽ bị khóa, các đề xuất khác liên quan không thể chấp nhận nữa và hệ thống tạo giao dịch Chờ bàn giao."
      confirmText="Xác nhận"
      cancelText="Hủy"
      loading={accept.isPending}
      onCancel={onClose}
      onConfirm={() => {
        if (!offer) return;
        accept.mutate(offer._id, {
          onSuccess: (res) => {
            onClose();
            toast.show('Đã chấp nhận đề xuất.', 'info');
            onAccepted(res.transaction._id);
          },
          onError: (err) => {
            onClose();
            toast.show(getErrorMessage(err));
          },
        });
      }}
    />
  );
}
