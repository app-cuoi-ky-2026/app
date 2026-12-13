import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  Button,
  Card,
  EmptyView,
  ErrorView,
  LoadingView,
  PhotoPlaceholder,
  ScreenHeader,
  StatusTag,
} from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, spacing } from '../../../theme';
import { OfferStatus } from '../../../types/enums';
import { Offer } from '../../../types/models';
import { formatTimeAgo } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { offerStatusTag } from '../../../utils/tags';
import { useItem } from '../../post/hooks/useItems';
import { useItemOffers } from '../hooks/useOffers';

/** Định dạng dòng thời gian gửi đề xuất */
function formatSentTime(iso: string): string {
  const rel = formatTimeAgo(iso);
  return `Gửi ${rel.charAt(0).toLowerCase()}${rel.slice(1)}`;
}

/** Thẻ đề xuất nhận được: người gửi, thời gian, cặp ảnh X ⇄ Y, tên món Y và nút Xem */
function ReceivedOfferCard({ offer, onOpen }: { offer: Offer; onOpen: () => void }) {
  const showTag = offer.status !== OfferStatus.PENDING;
  const tag = offerStatusTag(offer.status);

  return (
    <Card onPress={onOpen} style={styles.offerCard}>
      <View style={styles.offerHeader}>
        <Avatar name={offer.offerer?.fullname} url={offer.offerer?.avatar} size={40} />
        <View style={styles.offererInfo}>
          <Text style={styles.offererName} numberOfLines={1}>
            {offer.offerer?.fullname ?? 'Người dùng'}
          </Text>
          <Text style={styles.sentTime}>{formatSentTime(offer.createdAt)}</Text>
        </View>
        {showTag ? <StatusTag kind={tag.kind} label={tag.label} /> : null}
      </View>

      <View style={styles.tradeRow}>
        <View style={styles.thumbs}>
          <PhotoPlaceholder uri={offer.itemX?.photos?.[0]?.url} label="X" style={styles.thumb} />
          <Ionicons name="swap-horizontal" size={16} color={colors.text} />
          <PhotoPlaceholder uri={offer.itemY?.photos?.[0]?.url} label="Y" style={styles.thumb} />
        </View>
        <Text style={styles.itemYTitle} numberOfLines={3}>
          {offer.itemY?.title ?? 'Món đồ'}
        </Text>
        <Button
          title="Xem"
          variant="outlined"
          size="small"
          style={styles.viewBtn}
          onPress={onOpen}
        />
      </View>
    </Card>
  );
}

/** List đề xuất trao đổi nhận được cho bài đăng của tôi */
export default function OfferListScreen({ navigation, route }: RootScreenProps<'OfferList'>) {
  const { itemId } = route.params;
  const itemQuery = useItem(itemId);
  const offersQuery = useItemOffers(itemId);
  const offers = offersQuery.data?.pages.flatMap((p) => p.result) ?? [];

  const header = <ScreenHeader title="Đề xuất nhận được" onBack={() => navigation.goBack()} />;

  if (itemQuery.isPending || offersQuery.isPending) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (itemQuery.isError || !itemQuery.data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <ErrorView message={getErrorMessage(itemQuery.error)} onRetry={() => itemQuery.refetch()} />
      </SafeAreaView>
    );
  }

  if (offersQuery.isError && !offers.length) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <ErrorView
          message={getErrorMessage(offersQuery.error)}
          onRetry={() => offersQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const item = itemQuery.data;
  const pendingCount =
    item.pendingOfferCount ?? offers.filter((o) => o.status === OfferStatus.PENDING).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <FlatList
        data={offers}
        keyExtractor={(o) => o._id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <PhotoPlaceholder uri={item.photos?.[0]?.url} style={styles.summaryPhoto} />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.summarySub}>{pendingCount} đề xuất đang chờ</Text>
              </View>
            </View>
          </Card>
        }
        renderItem={({ item: offer }) => (
          <ReceivedOfferCard
            offer={offer}
            onOpen={() => navigation.navigate('OfferDetail', { offerId: offer._id })}
          />
        )}
        onEndReached={() =>
          offersQuery.hasNextPage && !offersQuery.isFetchingNextPage && offersQuery.fetchNextPage()
        }
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={offersQuery.isRefetching && !offersQuery.isFetchingNextPage}
            onRefresh={() => {
              void itemQuery.refetch();
              void offersQuery.refetch();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={<EmptyView message="Chưa có đề xuất trao đổi nào cho bài đăng này." />}
        ListFooterComponent={
          offersQuery.isFetchingNextPage ? (
            <ActivityIndicator color={colors.primary} />
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
  summaryCard: { marginBottom: spacing.md },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryPhoto: { width: 60, height: 60 },
  summaryInfo: { flex: 1, gap: spacing.xs },
  summaryTitle: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  summarySub: { fontSize: fontSize.caption, color: colors.textMuted },
  offerCard: { marginBottom: spacing.md, gap: spacing.md },
  offerHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  offererInfo: { flex: 1, gap: 2 },
  offererName: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  sentTime: { fontSize: fontSize.caption, color: colors.textMuted },
  tradeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  thumbs: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  thumb: { width: 52, height: 52 },
  itemYTitle: { flex: 1, fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  viewBtn: { alignSelf: 'center' },
});
