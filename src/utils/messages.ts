// Câu chữ tiếng Việt dùng chung: nhãn enum và thông báo lỗi (tài liệu chuẩn chung mục 4.4, 11).
import {
  CancelStatus,
  ErrorCode,
  ItemCondition,
  ItemStatus,
  ItemType,
  OfferStatus,
  RequestStatus,
  TxnStatus,
} from '../types/enums';
import { AppError } from '../api/client';

export const itemTypeLabel: Record<ItemType, string> = {
  [ItemType.GIVEAWAY]: 'Tặng miễn phí',
  [ItemType.TRADE]: 'Trao đổi',
};

/** Nhãn ngắn của hình thức, dùng trong danh sách "Bài đăng của tôi" */
export const itemTypeShortLabel: Record<ItemType, string> = {
  [ItemType.GIVEAWAY]: 'Tặng',
  [ItemType.TRADE]: 'Trao đổi',
};

export const itemConditionLabel: Record<ItemCondition, string> = {
  [ItemCondition.LIKE_NEW]: 'Như mới',
  [ItemCondition.GOOD]: 'Còn tốt',
  [ItemCondition.USED]: 'Đã dùng nhiều',
};

export const itemStatusLabel: Record<ItemStatus, string> = {
  [ItemStatus.AVAILABLE]: 'Khả dụng',
  [ItemStatus.LOCKED]: 'Đã khóa',
  [ItemStatus.COMPLETED]: 'Hoàn thành',
};

export const requestStatusLabel: Record<RequestStatus, string> = {
  [RequestStatus.PENDING]: 'Đang chờ',
  [RequestStatus.ACCEPTED]: 'Đã chấp nhận',
  [RequestStatus.REJECTED]: 'Đã từ chối',
  [RequestStatus.WITHDRAWN]: 'Đã rút',
};

export const offerStatusLabel: Record<OfferStatus, string> = {
  [OfferStatus.PENDING]: 'Đang chờ',
  [OfferStatus.ACCEPTED]: 'Đã chấp nhận',
  [OfferStatus.REJECTED]: 'Đã từ chối',
  [OfferStatus.WITHDRAWN]: 'Đã rút',
  [OfferStatus.INVALID]: 'Không còn hiệu lực',
};

export const txnStatusLabel: Record<TxnStatus, string> = {
  [TxnStatus.WAITING_HANDOVER]: 'Chờ bàn giao',
  [TxnStatus.WAITING_CONFIRM]: 'Chờ xác nhận hoàn thành',
  [TxnStatus.COMPLETED]: 'Hoàn thành',
  [TxnStatus.CANCELLED]: 'Đã hủy',
};

export const cancelStatusLabel: Record<CancelStatus, string> = {
  [CancelStatus.NONE]: 'Không có',
  [CancelStatus.REQUESTED]: 'Đang yêu cầu hủy',
  [CancelStatus.REJECTED]: 'Yêu cầu hủy bị từ chối',
};

/** Câu thông báo theo mã lỗi */
export const errorMessages: Record<ErrorCode, string> = {
  [ErrorCode.ITEM_NOT_AVAILABLE]: 'Món đồ này không còn khả dụng.',
  [ErrorCode.ALREADY_REQUESTED]: 'Bạn đã gửi yêu cầu cho món đồ này.',
  [ErrorCode.OWN_ITEM]: 'Bạn không thể yêu cầu món đồ của chính mình.',
  [ErrorCode.VALIDATION_FAILED]: 'Vui lòng nhập đầy đủ các trường bắt buộc.',
  [ErrorCode.INVALID_STATE]: 'Không thể sửa hoặc xóa khi đã có yêu cầu đang xử lý.',
  [ErrorCode.UNAUTHORIZED]: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  [ErrorCode.FORBIDDEN]: 'Bạn không có quyền thực hiện thao tác này.',
  [ErrorCode.NOT_FOUND]: 'Không tìm thấy dữ liệu.',
  [ErrorCode.EMAIL_EXISTS]: 'Email này đã được đăng ký.',
  [ErrorCode.PHONE_EXISTS]: 'Số điện thoại này đã được đăng ký.',
  [ErrorCode.NETWORK]: 'Không có kết nối mạng. Vui lòng thử lại.',
  [ErrorCode.UNKNOWN]: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
};

/**
 * Đổi lỗi bất kỳ thành câu tiếng Việt để hiện trên Toast.
 * overrides: câu riêng cho một mã trong ngữ cảnh cụ thể (ví dụ sai mật khẩu khi đăng nhập).
 */
export function getErrorMessage(err: unknown, overrides?: Partial<Record<ErrorCode, string>>): string {
  const code = err instanceof AppError ? err.code : ErrorCode.UNKNOWN;
  return overrides?.[code] ?? errorMessages[code] ?? errorMessages[ErrorCode.UNKNOWN];
}
