import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Chip, EmptyView, ErrorView, ItemCard, LoadingView, ScreenHeader } from '../../../components';
import { useAuth } from '../../account/AuthContext';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { TabScreenProps } from '../../../navigation/types';
import { ItemType } from '../../../types/enums';
import { getErrorMessage } from '../../../utils/messages';
import { myItemTag, mySentTag } from '../../../utils/tags';
import { useHomeItems } from '../hooks/useItems';
import { useCurrentLocation } from '../hooks/useCurrentLocation';

type Filter = 'ALL' | ItemType;
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: ItemType.GIVEAWAY, label: 'Tặng' },
  { value: ItemType.TRADE, label: 'Trao đổi' },
];

/** Chờ người dùng ngừng gõ rồi mới tìm */
function useDebounced<T>(value: T, ms = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** F1.1 Trang chủ: tìm theo tên/địa điểm, lọc Tặng/Trao đổi, sắp theo khoảng cách */
export default function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  const q = useDebounced(search.trim());
  const { coords, loading: locating } = useCurrentLocation();

  const params = useMemo(
    () => ({
      q: q || undefined,
      type: filter === 'ALL' ? undefined : filter,
      lat: coords?.lat,
      lng: coords?.lng,
    }),
    [q, filter, coords],
  );
  // Chờ lấy vị trí xong (hoặc bị từ chối) rồi mới tải để danh sách sắp đúng theo khoảng cách
  const query = useHomeItems(params, !locating);
  const items = query.data?.pages.flatMap((p) => p.result) ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Trao đổi đồ cũ"
        subtitle="Tặng và đổi đồ với người gần bạn"
        right={
          <Pressable
            onPress={() => navigation.navigate('Profile')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Tài khoản của tôi"
          >
            <Avatar name={user?.fullname} url={user?.avatar} size={36} />
          </Pressable>
        }
      />
      <View style={styles.controls}>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm theo tên đồ hoặc địa điểm"
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8} accessibilityLabel="Xóa tìm kiếm">
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.chips}>
          {FILTERS.map((f) => (
            <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} />
          ))}
        </View>
      </View>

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
            // Bài của tôi: nhãn "Bài của bạn" + viền nổi bật, bấm vào mở thẳng màn quản lý bài
            const mine = !!user && item.ownerId === user._id;
            return (
              <ItemCard
                item={item}
                highlighted={mine}
                extraTags={[mine ? myItemTag : mySentTag(item)]}
                onPress={() =>
                  navigation.navigate(mine ? 'MyPostDetail' : 'ItemDetail', { itemId: item._id })
                }
              />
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
          ListEmptyComponent={
            <EmptyView message={q ? 'Không tìm thấy món đồ phù hợp.' : 'Chưa có món đồ nào.'} />
          }
          ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}

      <Pressable style={styles.fab} onPress={() => navigation.navigate('CreatePost')} accessibilityRole="button">
        <Text style={styles.fabText}>+ Đăng đồ</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  controls: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.md },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchInput: { flex: 1, fontSize: fontSize.body, color: colors.text, paddingVertical: 8 },
  chips: { flexDirection: 'row', gap: 8 },
  list: { paddingHorizontal: spacing.screen, paddingBottom: 96 },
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
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  fabText: { color: colors.onPrimary, fontWeight: '700', fontSize: fontSize.body },
});
