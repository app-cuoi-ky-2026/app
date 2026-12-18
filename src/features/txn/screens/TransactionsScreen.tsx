import React, { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, EmptyView, ErrorView, LoadingView, ScreenHeader } from '../../../components';
import { TabScreenProps } from '../../../navigation/types';
import { colors, spacing } from '../../../theme';
import { TxnStatus } from '../../../types/enums';
import { getErrorMessage, txnStatusLabel } from '../../../utils/messages';
import { useAuth } from '../../account/AuthContext';
import { TxnCard } from '../components/TxnCard';
import { useTxnList } from '../hooks/useTransactions';

const FILTERS: { value?: TxnStatus; label: string }[] = [
  { label: 'Tất cả' },
  ...Object.values(TxnStatus).map((s) => ({ value: s, label: txnStatusLabel[s] })),
];

/** F4.1 Danh sách giao dịch: tự làm mới 15 giây, lọc theo trạng thái, tải thêm khi cuộn */
export default function TransactionsScreen({ navigation }: TabScreenProps<'Transactions'>) {
  const { user } = useAuth();
  const [status, setStatus] = useState<TxnStatus | undefined>();
  const query = useTxnList(status);
  const txns = query.data?.pages.flatMap((p) => p.result) ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Giao dịch" />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTERS.map((f) => (
            <Chip key={f.label} label={f.label} selected={f.value === status} onPress={() => setStatus(f.value)} />
          ))}
        </ScrollView>
      </View>
      {query.isPending ? (
        <LoadingView />
      ) : query.isError && !txns.length ? (
        <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : (
        <FlatList
          data={txns}
          keyExtractor={(t) => t._id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TxnCard txn={item} myId={user?._id} onPress={() => navigation.navigate('TxnDetail', { txnId: item._id })} />
          )}
          onEndReached={() => query.hasNextPage && !query.isFetchingNextPage && query.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl refreshing={query.isRefetching && !query.isFetchingNextPage} onRefresh={() => void query.refetch()} colors={[colors.primary]} />
          }
          ListEmptyComponent={<EmptyView message="Chưa có giao dịch nào. Giao dịch xuất hiện khi một yêu cầu hoặc đề xuất được chấp nhận." />}
          ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  chips: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.screen, paddingBottom: spacing.md },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
});