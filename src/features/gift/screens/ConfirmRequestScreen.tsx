import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ErrorView, ItemCard, LoadingView, ScreenHeader, useToast } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, spacing } from '../../../theme';
import { distanceKm } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { useCurrentLocation } from '../../post/hooks/useCurrentLocation';
import { useItem } from '../../post/hooks/useItems';
import { useCreateRequest } from '../hooks/useRequests';

/** F2.2 Xác nhận yêu cầu: xem lại món đồ rồi gửi yêu cầu nhận */
export default function ConfirmRequestScreen({ navigation, route }: RootScreenProps<'ConfirmRequest'>) {
  const { itemId } = route.params;
  const toast = useToast();
  const { coords } = useCurrentLocation();
  const { data: item, isPending, error, refetch } = useItem(itemId);
  const createRequest = useCreateRequest();

  const header = <ScreenHeader title="Xác nhận yêu cầu" onBack={() => navigation.goBack()} />;

  if (isPending) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <LoadingView />
      </SafeAreaView>
    );
  }
  if (error || !item) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <ErrorView message={getErrorMessage(error)} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  // Chi tiết bài không có distanceKm nên tự tính từ vị trí hiện tại (nếu có)
  const shown = {
    ...item,
    distanceKm: coords ? distanceKm(coords.lat, coords.lng, item.lat, item.lng) : undefined,
  };
  const ownerName = item.owner?.fullname ?? 'người đăng';

  const handleSubmit = () => {
    createRequest.mutate(itemId, {
      onSuccess: (request) => navigation.replace('RequestSuccess', { requestId: request._id }),
      onError: (err) => toast.show(getErrorMessage(err)),
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <ItemCard item={shown} />
        <Text style={styles.note}>
          Bạn đang yêu cầu nhận món đồ này từ {ownerName}. Mỗi người chỉ được gửi một yêu cầu cho một bài đăng.
        </Text>
      </ScrollView>
      <View style={styles.actions}>
        <Button title="Gửi yêu cầu" loading={createRequest.isPending} onPress={handleSubmit} />
        <Button
          title="Hủy"
          variant="outlined"
          disabled={createRequest.isPending}
          onPress={() => navigation.goBack()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.xl },
  note: { fontSize: fontSize.caption, color: colors.textMuted, lineHeight: 20 },
  actions: { padding: spacing.screen, gap: spacing.sm },
});
