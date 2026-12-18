// Hàm nhỏ dùng chung trong module giao dịch: xác định vai A/B và món của mình, món nhận về
import { ItemType, TxnItemRole } from '../../types/enums';
import { Item, Txn } from '../../types/models';

export const isOwnerOf = (txn: Txn, myId?: string) => txn.ownerId === myId;

/** Món của người xem và món nhận về. Tặng chỉ có một món (A là người cho, B là người nhận) */
export function sidesOf(txn: Txn, myId?: string): { mine?: Item; theirs?: Item } {
  const x = txn.items?.find((i) => i.role === TxnItemRole.OWNER_ITEM)?.item;
  const y = txn.items?.find((i) => i.role === TxnItemRole.COUNTERPART_ITEM)?.item;
  return isOwnerOf(txn, myId) ? { mine: x, theirs: y } : { mine: y, theirs: x };
}

export function txnTitle(txn: Txn, myId?: string): string {
  if (txn.type === ItemType.GIVEAWAY) {
    return txn.items?.[0]?.item?.title ?? 'Món đồ';
  }
  const { mine, theirs } = sidesOf(txn, myId);
  return `${mine?.title ?? 'Món đồ'} đổi ${theirs?.title ?? 'Món đồ'}`;
}

export const otherParty = (txn: Txn, myId?: string) => (isOwnerOf(txn, myId) ? txn.counterpart : txn.owner);

/** Còn bao lâu đến hạn, dạng "2 giờ 5 phút" hoặc "dưới 1 phút"; hết hạn trả "đang xử lý" */
export function formatRemaining(iso: string, now = Date.now()): string {
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return 'đang xử lý';
  const min = Math.floor(ms / 60_000);
  if (min < 1) return 'dưới 1 phút';
  const h = Math.floor(min / 60);
  return h ? `${h} giờ ${min % 60} phút` : `${min} phút`;
}