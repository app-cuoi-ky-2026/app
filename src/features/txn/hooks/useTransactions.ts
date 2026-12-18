// Hook gọi API giao dịch bằng TanStack Query. Màn hình chỉ dùng các hook này, không gọi txnApi trực tiếp.
import { QueryClient, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { txnApi } from '../../../api/txnApi';
import { TxnStatus } from '../../../types/enums';
import { Page, Txn } from '../../../types/models';
import { invalidateItems } from '../../post/hooks/useItems';
import { notificationKeys } from '../../gift/hooks/useNotifications';

export const txnKeys = {
  all: ['transactions'] as const,
  list: (status?: TxnStatus) => ['transactions', 'list', status ?? 'ALL'] as const,
  detail: (id: string) => ['transactions', 'detail', id] as const,
};

const PAGE_SIZE = 20;
/** Tự làm mới mỗi 15 giây khi màn đang mở để thấy thay đổi của đối phương hoặc của cron */
const REFRESH_MS = 15_000;

/** Làm mới giao dịch, thông báo và bài đăng sau khi trạng thái thay đổi */
const refreshAfterChange = (qc: QueryClient) =>
  Promise.all([
    qc.invalidateQueries({ queryKey: txnKeys.all }),
    qc.invalidateQueries({ queryKey: notificationKeys.all }),
    invalidateItems(qc),
  ]);

export function useTxnList(status?: TxnStatus) {
  return useInfiniteQuery({
    queryKey: txnKeys.list(status),
    queryFn: ({ pageParam }) => txnApi.list(status, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last: Page<Txn>) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
    refetchInterval: REFRESH_MS,
  });
}

export function useTxn(id: string) {
  return useQuery({ queryKey: txnKeys.detail(id), queryFn: () => txnApi.get(id), refetchInterval: REFRESH_MS });
}

export function useArrived() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => txnApi.arrived(id), onSuccess: () => refreshAfterChange(qc) });
}

export function useConfirm() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => txnApi.confirm(id), onSuccess: () => refreshAfterChange(qc) });
}

export function useRequestCancel() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => txnApi.requestCancel(id), onSuccess: () => refreshAfterChange(qc) });
}

export function useRespondCancel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) => txnApi.respondCancel(id, accept),
    onSuccess: () => refreshAfterChange(qc),
  });
}

export function useCancelDirect() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => txnApi.cancelDirect(id), onSuccess: () => refreshAfterChange(qc) });
}