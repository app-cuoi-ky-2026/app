// Hook gọi API bài đăng bằng TanStack Query. Màn hình chỉ dùng các hook này, không gọi postApi trực tiếp.
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ItemQuery, postApi } from '../../../api/postApi';
import { ItemInput } from '../../../types/models';

/** Khóa cache dùng chung; module khác đổi trạng thái món đồ thì gọi invalidateItems(queryClient) */
export const itemKeys = {
  all: ['items'] as const,
  list: (q: Omit<ItemQuery, 'page'>) => ['items', 'list', q] as const,
  mine: ['items', 'mine'] as const,
  detail: (id: string) => ['items', 'detail', id] as const,
};

export const invalidateItems = (qc: ReturnType<typeof useQueryClient>) =>
  qc.invalidateQueries({ queryKey: itemKeys.all });

const PAGE_SIZE = 20;

/** Trang chủ: danh sách bài khả dụng, tải thêm khi cuộn */
export function useHomeItems(q: Omit<ItemQuery, 'page' | 'limit'>, enabled = true) {
  return useInfiniteQuery({
    enabled,
    queryKey: itemKeys.list(q),
    queryFn: ({ pageParam }) => postApi.listItems({ ...q, page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

/** Bài đăng của tôi */
export function useMyItems() {
  return useInfiniteQuery({
    queryKey: itemKeys.mine,
    queryFn: ({ pageParam }) => postApi.listMyItems(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

/** Chi tiết một bài */
export function useItem(id: string) {
  return useQuery({ queryKey: itemKeys.detail(id), queryFn: () => postApi.getItem(id) });
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ItemInput) => postApi.createItem(body),
    onSuccess: () => invalidateItems(qc),
  });
}

export function useUpdateItem(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<ItemInput>) => postApi.updateItem(id, body),
    onSuccess: () => invalidateItems(qc),
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postApi.deleteItem(id),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: itemKeys.detail(id) });
      return invalidateItems(qc);
    },
  });
}
