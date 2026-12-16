import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { RequestStatus } from '../../../types/enums';
import { GiftRequest } from '../../../types/models';
import { formatTimeAgo } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { requestStatusTag } from '../../../utils/tags';
import { useItem } from '../../post/hooks/useItems';
import { useItemRequests } from '../hooks/useRequests';

/** "Gửi 10 phút trước" */
function formatSentTime(iso: string): string {
  const rel = formatTimeAgo(iso);
  return `Gửi ${rel.charAt(0).toLowerCase()}${rel.slice(1)}`;
}

/** Một dòng yêu cầu nhận được: người gửi, thời gian gửi, nhãn (nếu không còn chờ) và nút Xem */
function ReceivedRequestRow({ request, onOpen }: { request: GiftRequest; onOpen: () => void }) {
  const showTag = request.status !== RequestStatus.PENDING;
  const tag = requestStatusTag(request.status);

  return (
    <Card onPress={onOpen} style={styles.rowCard}>
      <Avatar name={request.requester?.fullname} url={request.requester?.avatar} size={40} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowName} numberOfLines={1}>
          {request.requester?.fullname ?? 'Người dùng'}
        </Text>
        <Text style={styles.rowSub}>{formatSentTime(request.createdAt)}</Text>
        {showTag ? <StatusTag kind={tag.kind} label={tag.label} /> : null}
      </View>
      <Button title="Xem" variant="outlined" size="small" onPress={onOpen} />
    </Card>
  );
}

/** F2.6 Danh sách yêu cầu nhận đồ của một bài (cho chủ bài), gửi trước hiện trước */
export default function RequestListScreen({ navigation, route }: RootScreenProps<'RequestList'>) {
  const { itemId } = route.params;
  const itemQuery = useItem(itemId);
  const requestsQuery = useItemRequests(itemId);
  const requests = requestsQuery.data?.pages.flatMap((p) => p.result) ?? [];

  const plainHeader = <ScreenHeader title="Yêu cầu nhận đồ" onBack={() => navigation.goBack()} />;

  if (itemQuery.isPending || requestsQuery.isPending) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {plainHeader}
        <LoadingView />
      </SafeAreaView>
    );
  }
  if (itemQuery.isError || !itemQuery.data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {plainHeader}
        <ErrorView message={getErrorMessage(itemQuery.error)} onRetry={() => itemQuery.refetch()} />
      </SafeAreaView>
    );
  }
  if (requestsQuery.isError && !requests.length) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {plainHeader}
        <ErrorView message={getErrorMessage(requestsQuery.error)} onRetry={() => requestsQuery.refetch()} />
      </SafeAreaView>
    );
  }

  const item = itemQuery.data;
  const pendingCount =
    item.pendingRequestCount ?? requests.filter((r) => r.status === RequestStatus.PENDING).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader
        title="Yêu cầu nhận đồ"
        subtitle={`${pendingCount} người đang yêu cầu`}
        onBack={() => navigation.goBack()}
      />
      <FlatList
        data={requests}
        keyExtractor={(r) => r._id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Card style={styles.summaryCard}>
              <PhotoPlaceholder uri={item.photos?.[0]?.url} style={styles.summaryPhoto} />
              <Text style={styles.summaryTitle} numberOfLines={2}>
                {item.title}
              </Text>
            </Card>
            <Text style={styles.hint}>Xem từng yêu cầu và chọn một người nhận.</Text>
          </View>
        }
        renderItem={({ item: request }) => (
          <ReceivedRequestRow
            request={request}
            onOpen={() => navigation.navigate('RequestDetail', { requestId: request._id })}
          />
        )}
        onEndReached={() =>
          requestsQuery.hasNextPage && !requestsQuery.isFetchingNextPage && requestsQuery.fetchNextPage()
        }
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={requestsQuery.isRefetching && !requestsQuery.isFetchingNextPage}
            onRefresh={() => {
              void itemQuery.refetch();
              void requestsQuery.refetch();
            }}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={<EmptyView message="Chưa có yêu cầu nhận đồ nào cho bài đăng này." />}
        ListFooterComponent={requestsQuery.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
  headerBlock: { gap: spacing.md, marginBottom: spacing.md },
  summaryCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryPhoto: { width: 56, height: 56 },
  summaryTitle: { flex: 1, fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  hint: { fontSize: fontSize.caption, color: colors.textMuted },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  rowInfo: { flex: 1, gap: 4 },
  rowName: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  rowSub: { fontSize: fontSize.caption, color: colors.textMuted },
});
