import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, ConfirmDialog, EmptyView, ErrorView, ItemCard, LoadingView, ScreenHeader, StatusTag } from '../../../components';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { TabScreenProps } from '../../../navigation/types';
import { ItemStatus } from '../../../types/enums';
import { Item } from '../../../types/models';
import { getErrorMessage, itemTypeShortLabel } from '../../../utils/messages';
import { itemStatusTag, itemTypeTag } from '../../../utils/tags';
import { useAuth } from '../../account/AuthContext';
import { DeletePostDialog } from '../components/DeletePostDialog';
import { useMyItems } from '../hooks/useItems';

/** Bài có thể sửa, xóa: còn khả dụng và không có yêu cầu/đề xuất đang chờ */
export const canEditItem = (it: Item) =>
  it.status === ItemStatus.AVAILABLE && !it.pendingRequestCount && !it.pendingOfferCount;

/** Các nhãn của một bài trong "Bài đăng của tôi": hình thức + số yêu cầu/đề xuất hoặc trạng thái */
export function MyItemTags({ item }: { item: Item }) {
  const typeTag = itemTypeTag(item.type, itemTypeShortLabel[item.type]);
  const pending: string[] = [];
  if (item.pendingRequestCount) pending.push(`${item.pendingRequestCount} yêu cầu`);
  if (item.pendingOfferCount) pending.push(`${item.pendingOfferCount} đề xuất`);
  const status = itemStatusTag(item.status);
  return (
    <>
      <StatusTag kind={typeTag.kind} label={typeTag.label} />
      {item.status === ItemStatus.AVAILABLE && pending.length ? (
        pending.map((p) => <StatusTag key={p} kind="pending" label={p} />)
      ) : (
        <StatusTag kind={status.kind} label={status.label} />
      )}
    </>
  );
}

/** F1.5 Bài đăng của tôi */
export default function MyPostsScreen({ navigation }: TabScreenProps<'MyPosts'>) {
  const { logout } = useAuth();
  const query = useMyItems();
  const items = query.data?.pages.flatMap((p) => p.result) ?? [];
  const [deleting, setDeleting] = useState<Item | null>(null);
  const [askLogout, setAskLogout] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Bài đăng của tôi"
        right={
          <Pressable onPress={() => setAskLogout(true)} hitSlop={10} accessibilityLabel="Đăng xuất">
            <Ionicons name="log-out-outline" size={24} color={colors.text} />
          </Pressable>
        }
      />
      {query.isPending ? (
        <LoadingView />
      ) : query.isError && !items.length ? (
        <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const editable = canEditItem(item);
            const available = item.status === ItemStatus.AVAILABLE;
            return (
              <ItemCard
                item={item}
                subtitle={null}
                tags={<MyItemTags item={item} />}
                onPress={() => navigation.navigate('MyPostDetail', { itemId: item._id })}
                footer={
                  available ? (
                    <View style={styles.footer}>
                      <View style={styles.actions}>
                        <Button title="Sửa" variant="outlined" size="small" disabled={!editable} onPress={() => navigation.navigate('EditPost', { itemId: item._id })} />
                        <Button title="Xóa" variant="outlined" size="small" disabled={!editable} onPress={() => setDeleting(item)} />
                      </View>
                      {!editable ? (
                        <Text style={styles.note}>Không thể sửa hoặc xóa khi đã có yêu cầu đang xử lý.</Text>
                      ) : null}
                    </View>
                  ) : null
                }
              />
            );
          }}
          onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl refreshing={query.isRefetching && !query.isFetchingNextPage} onRefresh={() => void query.refetch()} colors={[colors.primary]} />
          }
          ListEmptyComponent={<EmptyView message="Bạn chưa đăng món đồ nào. Bấm Đăng đồ để bắt đầu." />}
          ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}
      <Pressable style={styles.fab} onPress={() => navigation.navigate('CreatePost')} accessibilityRole="button">
        <Text style={styles.fabText}>+ Đăng đồ</Text>
      </Pressable>

      <DeletePostDialog item={deleting} onClose={() => setDeleting(null)} />
      <ConfirmDialog
        visible={askLogout}
        title="Đăng xuất?"
        message="Bạn sẽ cần đăng nhập lại để đăng đồ và gửi yêu cầu."
        confirmText="Đăng xuất"
        onCancel={() => setAskLogout(false)}
        onConfirm={() => {
          setAskLogout(false);
          logout();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: 96 },
  footer: { marginTop: spacing.md, gap: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  note: { fontSize: fontSize.caption, color: colors.textMuted },
  fab: {
    position: 'absolute',
    right: spacing.screen,
    bottom: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.control,
    paddingHorizontal: 18,
    minHeight: 44,
    justifyContent: 'center',
    elevation: 3,
  },
  fabText: { color: colors.onPrimary, fontWeight: '700', fontSize: fontSize.body },
});
