import React from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, EmptyView, ErrorView, LoadingView, ScreenHeader } from '../../../components';
import { TabScreenProps } from '../../../navigation/types';
import { colors, fontSize, spacing } from '../../../theme';
import { NotificationType, RefType } from '../../../types/enums';
import { AppNotification } from '../../../types/models';
import { formatTimeAgo } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { useAuth } from '../../account/AuthContext';
import { useMarkAllRead, useMarkRead, useNotificationList } from '../hooks/useNotifications';

type Nav = TabScreenProps<'Notifications'>['navigation'];

/** Mở màn tương ứng với thông báo, theo refType và loại thông báo (tài liệu chuẩn chung mục 6.3) */
function openNotification(navigation: Nav, n: AppNotification) {
  const ref = n.metadata;
  if (!ref) return;
  switch (ref.refType) {
    case RefType.REQUEST:
      // Chủ bài nhận yêu cầu mới hoặc yêu cầu bị rút thì xem chi tiết; người gửi nhận kết quả thì xem tab Yêu cầu
      if (n.type === NotificationType.NEW_REQUEST || n.type === NotificationType.REQUEST_WITHDRAWN) {
        navigation.navigate('RequestDetail', { requestId: ref.refId });
      } else {
        navigation.navigate('MainTabs', { screen: 'Requests', params: { tab: 'requests' } });
      }
      return;
    case RefType.OFFER:
      if (n.type === NotificationType.NEW_OFFER || n.type === NotificationType.OFFER_WITHDRAWN) {
        navigation.navigate('OfferDetail', { offerId: ref.refId });
      } else {
        navigation.navigate('MainTabs', { screen: 'Requests', params: { tab: 'offers' } });
      }
      return;
    case RefType.ITEM:
      navigation.navigate('ItemDetail', { itemId: ref.refId });
      return;
    case RefType.TXN:
      navigation.navigate('TxnDetail', { txnId: ref.refId });
      return;
  }
}

/** F2.5 Thông báo: danh sách thông báo của tôi, bấm để mở màn tương ứng và đánh dấu đã đọc */
export default function NotificationsScreen({ navigation }: TabScreenProps<'Notifications'>) {
  const { user } = useAuth();
  const query = useNotificationList();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const items = query.data?.pages.flatMap((p) => p.result) ?? [];
  const totalUnread = query.data?.pages[0]?.totalUnread ?? 0;
  const isUnread = (n: AppNotification) => !!user && !(n.userReadIds ?? []).includes(user._id);

  const handlePress = (n: AppNotification) => {
    if (isUnread(n)) markRead.mutate(n._id);
    openNotification(navigation, n);
  };

  const right =
    totalUnread > 0 ? (
      <Pressable onPress={() => markAllRead.mutate()} hitSlop={8} accessibilityRole="button">
        <Text style={styles.markAll}>Đọc tất cả</Text>
      </Pressable>
    ) : undefined;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Thông báo" right={right} />
      {query.isPending ? (
        <LoadingView />
      ) : query.isError && !items.length ? (
        <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const unread = isUnread(item);
            return (
              <Card onPress={() => handlePress(item)} style={[styles.card, unread && styles.cardUnread]}>
                <View style={styles.row}>
                  <View style={styles.texts}>
                    <Text style={[styles.title, unread && styles.titleUnread]} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.content} numberOfLines={3}>
                      {item.content}
                    </Text>
                    <Text style={styles.time}>{formatTimeAgo(item.createdAt)}</Text>
                  </View>
                  {unread ? <View style={styles.dot} /> : null}
                </View>
              </Card>
            );
          }}
          onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching && !query.isFetchingNextPage}
              onRefresh={() => void query.refetch()}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={<EmptyView message="Bạn chưa có thông báo nào." />}
          ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
  markAll: { fontSize: fontSize.caption, fontWeight: '600', color: colors.primary },
  card: { marginBottom: spacing.md },
  cardUnread: { borderColor: colors.primary },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  texts: { flex: 1, gap: 4 },
  title: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
  titleUnread: { fontWeight: '700' },
  content: { fontSize: fontSize.caption, color: colors.text },
  time: { fontSize: fontSize.label, color: colors.textMuted },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginTop: 6 },
});
