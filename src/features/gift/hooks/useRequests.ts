// Hook gọi API tặng đồ bằng TanStack Query. Màn hình chỉ dùng các hook này, không gọi giftApi trực tiếp.
import { QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { giftApi } from '../../../api/giftApi';
import { GiftRequest, Page } from '../../../types/models';
import { invalidateItems } from '../../post/hooks/useItems';
import { notificationKeys } from './useNotifications';

/** Khóa cache của yêu cầu nhận đồ */
export const requestKeys = {
  all: ['requests'] as const,
  mine: ['requests', 'mine'] as const,
  byItem: (itemId: string) => ['requests', 'item', itemId] as const,
  detail: (id: string) => ['requests', 'detail', id] as const,
};

const PAGE_SIZE = 20;

/** Trang tiếp theo của danh sách phân trang, hết thì trả undefined */
const getNextPageParam = (last: Page<GiftRequest>) =>
  last.page * last.limit < last.total ? last.page + 1 : undefined;

/** Làm mới yêu cầu, bài đăng và thông báo sau khi trạng thái thay đổi */
const refreshAfterChange = (qc: QueryClient) =>
  Promise.all([
    qc.invalidateQueries({ queryKey: requestKeys.all }),
    invalidateItems(qc),
    qc.invalidateQueries({ queryKey: notificationKeys.all }),
  ]);

/** Yêu cầu tôi đã gửi */
export function useMyRequests() {
  return useInfiniteQuery({
    queryKey: requestKeys.mine,
    queryFn: ({ pageParam }) => giftApi.listMyRequests(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
  });
}

/** Yêu cầu nhận được của một bài (chủ bài) */
export function useItemRequests(itemId: string) {
  return useInfiniteQuery({
    queryKey: requestKeys.byItem(itemId),
    queryFn: ({ pageParam }) => giftApi.listItemRequests(itemId, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
  });
}

/** Chi tiết một yêu cầu */
export function useRequest(id: string) {
  return useQuery({ queryKey: requestKeys.detail(id), queryFn: () => giftApi.getRequest(id) });
}

/** Gửi yêu cầu nhận món đồ */
export function useCreateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => giftApi.createRequest(itemId),
    onSuccess: () => refreshAfterChange(qc),
  });
}

/** Chấp nhận yêu cầu (trả về cả giao dịch vừa tạo) */
export function useAcceptRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftApi.acceptRequest(id),
    onSuccess: () => refreshAfterChange(qc),
  });
}

/** Từ chối yêu cầu (chủ bài) */
export function useRejectRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftApi.rejectRequest(id),
    onSuccess: () => refreshAfterChange(qc),
  });
}

/** Rút yêu cầu (người gửi) */
export function useWithdrawRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => giftApi.withdrawRequest(id),
    onSuccess: () => refreshAfterChange(qc),
  });
}
