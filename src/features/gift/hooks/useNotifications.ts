// Hook gọi API thông báo bằng TanStack Query. Màn hình chỉ dùng các hook này, không gọi notificationApi trực tiếp.
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NotificationPage, notificationApi } from '../../../api/notificationApi';

/** Khóa cache của thông báo */
export const notificationKeys = {
  all: ['notifications'] as const,
  list: ['notifications', 'list'] as const,
  unread: ['notifications', 'unread'] as const,
};

const PAGE_SIZE = 20;
/** Tự làm mới mỗi 15 giây khi app đang mở (chưa có thông báo đẩy) */
const REFRESH_MS = 15_000;

/** Danh sách thông báo, tải thêm khi cuộn, tự làm mới định kỳ */
export function useNotificationList() {
  return useInfiniteQuery({
    queryKey: notificationKeys.list,
    queryFn: ({ pageParam }) => notificationApi.list(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last: NotificationPage) =>
      last.page * last.limit < last.total ? last.page + 1 : undefined,
    refetchInterval: REFRESH_MS,
  });
}

/** Số thông báo chưa đọc, dùng cho số trên tab Thông báo */
export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unread,
    queryFn: async () => (await notificationApi.unreadCount()).count,
    refetchInterval: REFRESH_MS,
  });
}

/** Đánh dấu một thông báo đã đọc */
export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

/** Đánh dấu tất cả thông báo đã đọc */
export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
