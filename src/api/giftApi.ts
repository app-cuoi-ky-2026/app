// API tặng đồ (Lê Đức Mạnh): gửi, xem, chấp nhận, từ chối, rút yêu cầu nhận đồ
import { api } from './client';
import { GiftRequest, Page, Txn } from '../types/models';

/** Kết quả chấp nhận yêu cầu: yêu cầu đã ACCEPTED và giao dịch vừa được tạo */
export interface AcceptRequestResult {
  request: GiftRequest;
  transaction: Txn;
}

export const giftApi = {
  /** Gửi yêu cầu nhận món đồ Tặng */
  createRequest: (itemId: string) => api.post<GiftRequest>(`/item/${itemId}/request`),

  /** Danh sách yêu cầu nhận của một bài (chỉ chủ bài), gửi trước hiện trước */
  listItemRequests: (itemId: string, page = 1, limit = 20) =>
    api.get<Page<GiftRequest>>(`/item/${itemId}/request`, {
      params: { page, limit, order: 'createdAt:ASC' },
    }),

  /** Yêu cầu tôi đã gửi, mới nhất trước */
  listMyRequests: (page = 1, limit = 20) =>
    api.get<Page<GiftRequest>>('/request/mine', {
      params: { page, limit, order: 'createdAt:DESC' },
    }),

  /** Chi tiết một yêu cầu */
  getRequest: (id: string) => api.get<GiftRequest>(`/request/${id}`),

  /** Chủ bài chấp nhận: khóa món đồ, từ chối các yêu cầu còn lại, tạo giao dịch */
  acceptRequest: (id: string) => api.post<AcceptRequestResult>(`/request/${id}/accept`),

  /** Chủ bài từ chối */
  rejectRequest: (id: string) => api.post<GiftRequest>(`/request/${id}/reject`),

  /** Người gửi rút yêu cầu */
  withdrawRequest: (id: string) => api.post<GiftRequest>(`/request/${id}/withdraw`),
};
