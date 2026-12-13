import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  Card,
  EmptyView,
  ErrorView,
  LoadingView,
  PhotoPlaceholder,
  ScreenHeader,
} from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { ItemStatus, ItemType } from '../../../types/enums';
import { Item } from '../../../types/models';
import { getErrorMessage } from '../../../utils/messages';
import { useItem, useMyItems } from '../../post/hooks/useItems';

/** Nút radio tròn thể hiện trạng thái đang chọn của một món */
function RadioDot({ selected }: { selected: boolean }) {
  return (
    <View style={[styles.radioOuter, selected && styles.radioOuterOn]}>
      {selected ? <View style={styles.radioInner} /> : null}
    </View>
  );
}

/** Thẻ món đồ của tôi có thể chọn để trao đổi */
function PickableItemCard({
  item,
  selected,
  onSelect,
}: {
  item: Item;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Card onPress={onSelect} style={[styles.card, selected && styles.cardSelected]}>
      <View style={styles.row}>
        <RadioDot selected={selected} />
        <PhotoPlaceholder uri={item.photos?.[0]?.url} style={styles.photo} />
        <View style={styles.info}>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.condition} numberOfLines={1}>
            {item.condition}
          </Text>
        </View>
      </View>
    </Card>
  );
}

/** Chọn món của tôi (hình thức Trao đổi, còn khả dụng) để đổi lấy món X */
export default function PickMyItemScreen({ navigation, route }: RootScreenProps<'PickMyItem'>) {
  const { itemId } = route.params;
  const itemQuery = useItem(itemId);
  const myItemsQuery = useMyItems();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allMyItems = useMemo(
    () => myItemsQuery.data?.pages.flatMap((p) => p.result) ?? [],
    [myItemsQuery.data],
  );

  // Chỉ giữ lại các món trao đổi đang khả dụng của tôi (và khác món X)
  const eligibleItems = useMemo(
    () =>
      allMyItems.filter(
        (it) =>
          it.type === ItemType.TRADE &&
          it.status === ItemStatus.AVAILABLE &&
          it._id !== itemId,
      ),
    [allMyItems, itemId],
  );

  // Nếu trang hiện tại chưa có món phù hợp nhưng máy chủ còn trang sau thì tự tải tiếp
  useEffect(() => {
    if (
      !myItemsQuery.isPending &&
      eligibleItems.length === 0 &&
      myItemsQuery.hasNextPage &&
      !myItemsQuery.isFetchingNextPage
    ) {
      void myItemsQuery.fetchNextPage();
    }
  }, [
    eligibleItems.length,
    myItemsQuery.isPending,
    myItemsQuery.hasNextPage,
    myItemsQuery.isFetchingNextPage,
    myItemsQuery.fetchNextPage,
  ]);

  // Chọn sẵn món đầu tiên nếu chưa chọn hoặc món từng chọn không còn trong danh sách
  const activeSelectedId = useMemo(() => {
    if (selectedId && eligibleItems.some((it) => it._id === selectedId)) return selectedId;
    return eligibleItems[0]?._id ?? null;
  }, [eligibleItems, selectedId]);

  const header = <ScreenHeader title="Chọn món của tôi" onBack={() => navigation.goBack()} />;

  if (itemQuery.isPending || myItemsQuery.isPending) {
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

  if (myItemsQuery.isError && !allMyItems.length) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <ErrorView
          message={getErrorMessage(myItemsQuery.error)}
          onRetry={() => myItemsQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const targetItem = itemQuery.data;
  const searchingMore = eligibleItems.length === 0 && myItemsQuery.isFetchingNextPage;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      {searchingMore ? (
        <LoadingView />
      ) : (
        <FlatList
          data={eligibleItems}
          keyExtractor={(it) => it._id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.intro}>
              Bạn muốn đổi lấy: <Text style={styles.introHighlight}>{targetItem.title}</Text>. Chọn
              một món bạn đã đăng.
            </Text>
          }
          renderItem={({ item }) => (
            <PickableItemCard
              item={item}
              selected={item._id === activeSelectedId}
              onSelect={() => setSelectedId(item._id)}
            />
          )}
          onEndReached={() =>
            myItemsQuery.hasNextPage &&
            !myItemsQuery.isFetchingNextPage &&
            myItemsQuery.fetchNextPage()
          }
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={myItemsQuery.isRefetching && !myItemsQuery.isFetchingNextPage}
              onRefresh={() => {
                void itemQuery.refetch();
                void myItemsQuery.refetch();
              }}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <EmptyView message="Bạn chưa có món đồ trao đổi nào đang khả dụng." />
              <Button
                title="Đăng món để trao đổi"
                onPress={() => navigation.navigate('CreatePost')}
              />
            </View>
          }
          ListFooterComponent={
            myItemsQuery.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined
          }
        />
      )}
      {eligibleItems.length > 0 ? (
        <View style={styles.actions}>
          <Button
            title="Tiếp tục"
            disabled={!activeSelectedId}
            onPress={() => {
              if (!activeSelectedId) return;
              navigation.navigate('ConfirmOffer', { itemId, itemYId: activeSelectedId });
            }}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
  intro: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  introHighlight: { fontWeight: '700', color: colors.text },
  card: { marginBottom: spacing.md },
  cardSelected: { borderColor: colors.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterOn: { borderColor: colors.primary },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  photo: { width: 64, height: 64 },
  info: { flex: 1, gap: spacing.xs, justifyContent: 'center' },
  itemTitle: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  condition: { fontSize: fontSize.caption, color: colors.textMuted },
  emptyWrap: { gap: spacing.md },
  actions: { padding: spacing.screen },
});
