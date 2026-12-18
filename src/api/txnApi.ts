// API giao dịch (Nguyễn Tùng Dương): danh sách, chi tiết, báo đã đến, hủy, xác nhận hoàn thành
import { api } from './client';
import { Page, Txn } from '../types/models';
import { TxnStatus } from '../types/enums';

export const txnApi = {
  list: (status?: TxnStatus, page = 1, limit = 20) =>
    api.get<Page<Txn>>('/transaction', { params: { page, limit, ...(status ? { status } : {}) } }),

  /** Chi tiết giao dịch kèm số điện thoại đối phương, cờ nút bấm (actions) và hạn kế tiếp (deadlineAt) */
  get: (id: string) => api.get<Txn>(`/transaction/${id}`),

  arrived: (id: string) => api.post<Txn>(`/transaction/${id}/arrived`),

  confirm: (id: string) => api.post<Txn>(`/transaction/${id}/confirm`),

  requestCancel: (id: string) => api.post<Txn>(`/transaction/${id}/cancel-request`),

  respondCancel: (id: string, accept: boolean) =>
    api.post<Txn>(`/transaction/${id}/cancel-respond`, { accept }),

  /** Người đăng (A) hủy vì đối phương không đến sau thời gian chờ */
  cancelDirect: (id: string) => api.post<Txn>(`/transaction/${id}/cancel-direct`),
};