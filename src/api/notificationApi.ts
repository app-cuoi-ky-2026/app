// API thông báo (Lê Đức Mạnh): danh sách, số chưa đọc, đánh dấu đã đọc
import { api } from './client';
import { AppNotification, Page } from '../types/models';

/** Trang thông báo, kèm tổng số thông báo chưa đọc */
export type NotificationPage = Page<AppNotification> & { totalUnread: number };

export const notificationApi = {
  /** Thông báo của tôi, mới nhất trước */
  list: (page = 1, limit = 20) =>
    api.get<NotificationPage>('/notification/me/page', {
      params: { page, limit, order: 'createdAt:DESC' },
    }),

  /** Số thông báo chưa đọc (hiện trên tab Thông báo) */
  unreadCount: () => api.get<{ count: number }>('/notification/unread-count'),

  /** Đánh dấu một thông báo đã đọc */
  markRead: (id: string) => api.post<AppNotification>(`/notification/read/${id}`),

  /** Đánh dấu tất cả thông báo đã đọc */
  markAllRead: () => api.post<{ n: number }>('/notification/read/all'),
};
