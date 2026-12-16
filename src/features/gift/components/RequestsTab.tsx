import React, { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, ConfirmDialog, EmptyView, ErrorView, LoadingView, useToast } from '../../../components';
import { colors, spacing } from '../../../theme';
import { RequestStatus } from '../../../types/enums';
import { GiftRequest } from '../../../types/models';
import { getErrorMessage } from '../../../utils/messages';
import { useMyRequests, useWithdrawRequest } from '../hooks/useRequests';
import { RequestCard } from './RequestCard';

/** Tab Nhận đồ trong màn Yêu cầu của tôi: các yêu cầu tôi đã gửi, rút khi còn đang chờ */
export function RequestsTab() {
  const navigation = useNavigation();
  const toast = useToast();
  const query = useMyRequests();
  const withdraw = useWithdrawRequest();
  const [withdrawing, setWithdrawing] = useState<GiftRequest | null>(null);
  const requests = query.data?.pages.flatMap((p) => p.result) ?? [];

  if (query.isPending) return <LoadingView />;
  if (query.isError && !requests.length) {
    return <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />;
  }

  const handleWithdraw = () => {
    if (!withdrawing) return;
    withdraw.mutate(withdrawing._id, {
      onSuccess: () => {
        setWithdrawing(null);
        toast.show('Đã rút yêu cầu.', 'info');
      },
      onError: (err) => {
        setWithdrawing(null);
        toast.show(getErrorMessage(err));
      },
    });
  };

  return (
    <>
      <FlatList
        data={requests}
        keyExtractor={(r) => r._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <RequestCard
            request={item}
            onPress={() => navigation.navigate('RequestDetail', { requestId: item._id })}
            footer={
              item.status === RequestStatus.PENDING ? (
                <Button title="Rút yêu cầu" variant="outlined" size="small" onPress={() => setWithdrawing(item)} />
              ) : item.status === RequestStatus.ACCEPTED ? (
                <Button
                  title="Xem giao dịch"
                  size="small"
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Transactions' })}
                />
              ) : undefined
            }
          />
        )}
        onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => void query.refetch()}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={<EmptyView message="Bạn chưa gửi yêu cầu nhận đồ nào." />}
        ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
      />
      <ConfirmDialog
        visible={!!withdrawing}
        title="Rút yêu cầu này?"
        message="Bạn có thể gửi lại yêu cầu nếu món đồ vẫn còn khả dụng."
        confirmText="Rút yêu cầu"
        loading={withdraw.isPending}
        onCancel={() => setWithdrawing(null)}
        onConfirm={handleWithdraw}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
});
