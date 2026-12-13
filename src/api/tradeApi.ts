// API trao đổi (Phạm Minh Đức): gửi, xem, chấp nhận, từ chối, rút đề xuất
import { api } from './client';
import { Offer, Page, Txn } from '../types/models';

/** Kết quả chấp nhận đề xuất: đề xuất đã ACCEPTED và giao dịch vừa được tạo */
export interface AcceptOfferResult {
  offer: Offer;
  transaction: Txn;
}

export const tradeApi = {
  /** Gửi đề xuất: đổi món Y của tôi lấy món X */
  createOffer: (itemXId: string, itemYId: string) =>
    api.post<Offer>(`/item/${itemXId}/offer`, { itemYId }),

  /** List đề xuất nhận được của một bài (chỉ chủ post), gửi trước hiện trước */
  listItemOffers: (itemXId: string, page = 1, limit = 20) =>
    api.get<Page<Offer>>(`/item/${itemXId}/offer`, {
      params: { page, limit, order: 'createdAt:ASC' },
    }),

  /** Đề xuất tôi đã gửi, mới nhất trước */
  listMyOffers: (page = 1, limit = 20) =>
    api.get<Page<Offer>>('/offer/mine', { params: { page, limit, order: 'createdAt:DESC' } }),

  /** Chi tiết một đề xuất */
  getOffer: (id: string) => api.get<Offer>(`/offer/${id}`),

  /** Chủ bài chấp nhận: khóa hai món và tạo giao dịch */
  acceptOffer: (id: string) => api.post<AcceptOfferResult>(`/offer/${id}/accept`),

  /** Chủ bài từ chối */
  rejectOffer: (id: string) => api.post<Offer>(`/offer/${id}/reject`),

  /** Người đề xuất rút yêu cầu */
  withdrawOffer: (id: string) => api.post<Offer>(`/offer/${id}/withdraw`),
};
