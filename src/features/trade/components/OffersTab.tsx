import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, EmptyView, ErrorView, LoadingView } from '../../../components';
import { colors, spacing } from '../../../theme';
import { OfferStatus } from '../../../types/enums';
import { getErrorMessage } from '../../../utils/messages';
import { useMyOffers } from '../hooks/useOffers';
import { OfferCard } from './OfferCard';

/** Tab Đề xuất của tôi */
export function OffersTab() {
  const navigation = useNavigation();
  const query = useMyOffers();
  const offers = query.data?.pages.flatMap((p) => p.result) ?? [];

  if (query.isPending) return <LoadingView />;
  if (query.isError && !offers.length) {
    return <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />;
  }

  return (
    <FlatList
      data={offers}
      keyExtractor={(o) => o._id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <OfferCard
          offer={item}
          onPress={() => navigation.navigate('OfferDetail', { offerId: item._id })}
          footer={
            item.status === OfferStatus.ACCEPTED ? (
              <Button
                title="Xem giao dịch"
                onPress={() => navigation.navigate('MainTabs', { screen: 'Transactions' })}
              />
            ) : undefined
          }
        />
      )}
      onEndReached={() =>
        query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()
      }
      onEndReachedThreshold={0.4}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => void query.refetch()}
          colors={[colors.primary]}
        />
      }
      ListEmptyComponent={<EmptyView message="Bạn chưa gửi đề xuất trao đổi nào." />}
      ListFooterComponent={
        query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
});
