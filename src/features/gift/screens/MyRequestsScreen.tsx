import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyView, ScreenHeader, Segmented } from '../../../components';
import { TabScreenProps } from '../../../navigation/types';
import { colors, spacing } from '../../../theme';
import { OffersTab } from '../../trade/components/OffersTab';

type TabKey = 'requests' | 'offers';

const TABS: { value: TabKey; label: string }[] = [
  { value: 'requests', label: 'Nhận đồ' },
  { value: 'offers', label: 'Đề xuất' },
];

/** F2.4 / F3.5 Yêu cầu của tôi – gồm hai tab: Yêu cầu (TV2) và Đề xuất (TV3: Phạm Minh Đức) */
export default function MyRequestsScreen({ route }: TabScreenProps<'Requests'>) {
  const [tab, setTab] = useState<TabKey>(route.params?.tab ?? 'requests');

  // Nếu màn khác chuyển về đây và báo mở sẵn tab nào thì tự chuyển sang tab đó
  useEffect(() => {
    if (route.params?.tab) setTab(route.params.tab);
  }, [route.params?.tab]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="Yêu cầu của tôi" />
      <View style={styles.segmentWrap}>
        <Segmented options={TABS} value={tab} onChange={setTab} />
      </View>
      {tab === 'requests' ? (
        // Thành viên 2 thay phần này bằng RequestsTab khi làm
        <EmptyView message="Màn hình đang được Thành viên 2 xây dựng." />
      ) : (
        <OffersTab />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  segmentWrap: { paddingHorizontal: spacing.screen, marginBottom: spacing.md },
});
