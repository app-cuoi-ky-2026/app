// Hook gọi API trao đổi bằng TanStack Query. Màn hình chỉ dùng các hook này, không gọi tradeApi trực tiếp.
import { QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tradeApi } from '../../../api/tradeApi';
import { Offer, Page } from '../../../types/models';
import { invalidateItems } from '../../post/hooks/useItems';

/** Khóa cache của đề xuất */
export const offerKeys = {
  all: ['offers'] as const,
  mine: ['offers', 'mine'] as const,
  byItem: (itemId: string) => ['offers', 'item', itemId] as const,
  detail: (id: string) => ['offers', 'detail', id] as const,
};

const PAGE_SIZE = 20;

/** Trang tiếp theo của danh sách phân trang, hết thì trả undefined */
const getNextPageParam = (last: Page<Offer>) =>
  last.page * last.limit < last.total ? last.page + 1 : undefined;

/** Làm mới dữ liệu đề xuất và bài đăng sau khi trạng thái thay đổi */
const refreshAfterChange = (qc: QueryClient) =>
  Promise.all([qc.invalidateQueries({ queryKey: offerKeys.all }), invalidateItems(qc)]);

/** Đề xuất tôi đã gửi */
export function useMyOffers() {
  return useInfiniteQuery({
    queryKey: offerKeys.mine,
    queryFn: ({ pageParam }) => tradeApi.listMyOffers(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
  });
}

/** Đề xuất nhận được của một bài */
export function useItemOffers(itemId: string) {
  return useInfiniteQuery({
    queryKey: offerKeys.byItem(itemId),
    queryFn: ({ pageParam }) => tradeApi.listItemOffers(itemId, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam,
  });
}

/** Chi tiết một đề xuất */
export function useOffer(id: string) {
  return useQuery({ queryKey: offerKeys.detail(id), queryFn: () => tradeApi.getOffer(id) });
}

/** Gửi đề xuất */
export function useCreateOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemXId, itemYId }: { itemXId: string; itemYId: string }) =>
      tradeApi.createOffer(itemXId, itemYId),
    onSuccess: () => refreshAfterChange(qc),
  });
}

/** Chấp nhận đề xuất (trả về cả giao dịch vừa tạo) */
export function useAcceptOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tradeApi.acceptOffer(id),
    onSuccess: () => refreshAfterChange(qc),
  });
}

/** Từ chối đề xuất (chủ post) */
export function useRejectOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tradeApi.rejectOffer(id),
    onSuccess: () => refreshAfterChange(qc),
  });
}

/** Rút đề xuất (người gửi) */
export function useWithdrawOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tradeApi.withdrawOffer(id),
    onSuccess: () => refreshAfterChange(qc),
  });
}
