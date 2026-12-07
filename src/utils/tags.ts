// Chọn màu nhãn (StatusTag) theo trạng thái, theo cột "Dùng cho" của bảng màu 4.1
import type { TagKind } from '../components/StatusTag';
import { ItemStatus, ItemType, OfferStatus, RequestStatus, TxnStatus } from '../types/enums';
import {
  itemStatusLabel,
  itemTypeLabel,
  offerStatusLabel,
  requestStatusLabel,
  txnStatusLabel,
} from './messages';

type Tag = { kind: TagKind; label: string };

export const itemTypeTag = (t: ItemType, label = itemTypeLabel[t]): Tag => ({
  kind: t === ItemType.GIVEAWAY ? 'gift' : 'trade',
  label,
});

export const itemStatusTag = (s: ItemStatus): Tag => ({
  kind: s === ItemStatus.LOCKED ? 'pending' : 'gift',
  label: itemStatusLabel[s],
});

export const requestStatusTag = (s: RequestStatus): Tag => ({
  kind: s === RequestStatus.PENDING ? 'pending' : s === RequestStatus.ACCEPTED ? 'gift' : 'danger',
  label: requestStatusLabel[s],
});

export const offerStatusTag = (s: OfferStatus): Tag => ({
  kind: s === OfferStatus.PENDING ? 'pending' : s === OfferStatus.ACCEPTED ? 'gift' : 'danger',
  label: offerStatusLabel[s],
});

export const txnStatusTag = (s: TxnStatus): Tag => ({
  kind:
    s === TxnStatus.WAITING_CONFIRM ? 'pending' : s === TxnStatus.CANCELLED ? 'danger' : 'gift',
  label: txnStatusLabel[s],
});
