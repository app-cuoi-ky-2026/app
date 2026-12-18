// Kiểu dữ liệu trả về từ API, khớp các bảng ở tài liệu chuẩn chung mục 5.1.
// Thời gian là chuỗi ISO 8601. Khóa chính luôn tên _id.
import {
  CancelStatus,
  ItemStatus,
  ItemType,
  NotificationType,
  OfferStatus,
  RefType,
  RequestStatus,
  TxnItemRole,
  TxnStatus,
} from './enums';

/** Danh sách có phân trang: data của các API trả trang */
export interface Page<T> {
  page: number;
  offset: number;
  limit: number;
  total: number;
  result: T[];
}

export interface User {
  _id: string;
  fullname: string;
  email: string;
  phone?: string;
  avatar?: string | null;
  createdAt?: string;
}

/** user trong phản hồi đăng nhập (bộ khung dùng id thay vì _id) */
export interface AuthUser {
  id: string;
  email: string;
  fullname: string;
  avatar?: string | null;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}

export interface ItemPhoto {
  _id: string;
  url: string; // đường dẫn tương đối /uploads/..., hiển thị qua utils/format.resolveImageUrl
  sortOrder: number;
}

export interface Item {
  _id: string;
  ownerId: string;
  title: string;
  description?: string | null;
  type: ItemType;
  /** Tình trạng do người đăng tự nhập, ví dụ "Còn tốt, hơi trầy" (tối đa 100 ký tự) */
  condition: string;
  status: ItemStatus;
  lat: number;
  lng: number;
  addressText: string;
  photos: ItemPhoto[];
  owner?: Pick<User, '_id' | 'fullname' | 'avatar'>;
  /** Có khi GET /item gửi lat, lng */
  distanceKm?: number;
  /** Có ở GET /item/mine và khi chủ bài xem chi tiết */
  pendingRequestCount?: number;
  pendingOfferCount?: number;
  /** Có ở GET /item và khi người khác xem chi tiết: _id yêu cầu nhận đồ / đề xuất trao đổi mình đã gửi
   *  cho món này (PENDING hoặc ACCEPTED), null nếu chưa gửi */
  myRequestId?: string | null;
  myOfferId?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Thân yêu cầu tạo / sửa bài */
export interface ItemInput {
  title: string;
  description?: string;
  type: ItemType;
  /** Tình trạng do người đăng tự nhập, ví dụ "Còn tốt, hơi trầy" (tối đa 100 ký tự) */
  condition: string;
  lat: number;
  lng: number;
  addressText: string;
  photoUrls: string[];
}

export interface GiftRequest {
  _id: string;
  itemId: string;
  requesterId: string;
  status: RequestStatus;
  item?: Item;
  requester?: Pick<User, '_id' | 'fullname' | 'avatar'>;
  createdAt: string;
  updatedAt: string;
}

export interface Offer {
  _id: string;
  itemXId: string;
  itemYId: string;
  offererId: string;
  status: OfferStatus;
  itemX?: Item;
  itemY?: Item;
  offerer?: Pick<User, '_id' | 'fullname' | 'avatar'>;
  createdAt: string;
  updatedAt: string;
}

export interface TxnItem {
  transactionId: string;
  itemId: string;
  role: TxnItemRole;
  item?: Item;
}

/** Cờ nút bấm của giao dịch cho người đang xem (máy chủ tính, app chỉ hiển thị) */
export interface TxnActions {
  canArrive: boolean;
  canConfirm: boolean;
  canRequestCancel: boolean;
  canRespondCancel: boolean;
  canCancelDirect: boolean;
  myConfirmed: boolean;
}

export interface Txn {
  _id: string;
  type: ItemType;
  sourceId: string;
  ownerId: string;
  counterpartId: string;
  status: TxnStatus;
  arrivedAt?: string | null;
  arrivedUserId?: string | null;
  cancelStatus: CancelStatus;
  cancelRequestedBy?: string | null;
  cancelRequestedAt?: string | null;
  ownerConfirmedAt?: string | null;
  counterpartConfirmedAt?: string | null;
  firstConfirmedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  items?: TxnItem[];
  /** Hạn tự động kế tiếp (hủy, chờ xác nhận, chờ đối phương đến); null nếu không có */
  deadlineAt?: string | null;
  actions?: TxnActions;
  owner?: Pick<User, '_id' | 'fullname' | 'phone'>;
  counterpart?: Pick<User, '_id' | 'fullname' | 'phone'>;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  _id: string;
  userIds: string[];
  userReadIds: string[];
  type: NotificationType;
  title: string;
  content: string;
  metadata?: { refType: RefType; refId: string } | null;
  createdAt: string;
}