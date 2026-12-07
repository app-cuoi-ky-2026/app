import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ErrorView, LoadingView, ScreenHeader, StatusTag } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { RootScreenProps } from '../../../navigation/types';
import { ItemStatus, ItemType } from '../../../types/enums';
import { getErrorMessage, itemConditionLabel } from '../../../utils/messages';
import { itemStatusTag, itemTypeTag } from '../../../utils/tags';
import { DeletePostDialog } from '../components/DeletePostDialog';
import { InfoRows } from '../components/InfoRows';
import { PhotoGallery } from '../components/PhotoGallery';
import { useItem } from '../hooks/useItems';
import { canEditItem } from './MyPostsScreen';

/** F1.6 Chi tiết bài đăng của tôi: sửa, xóa, hoặc mở danh sách yêu cầu / đề xuất */
export default function MyPostDetailScreen({ navigation, route }: RootScreenProps<'MyPostDetail'>) {
  const { itemId } = route.params;
  const { data: item, isPending, error, refetch } = useItem(itemId);
  const [deleting, setDeleting] = useState(false);

  const header = (
    <ScreenHeader
      title="Bài đăng của tôi"
      onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('MainTabs', { screen: 'MyPosts' }))}
    />
  );
  if (isPending) return <SafeAreaView style={styles.safe}>{header}<LoadingView /></SafeAreaView>;
  if (error || !item)
    return (
      <SafeAreaView style={styles.safe}>
        {header}
        <ErrorView message={getErrorMessage(error)} onRetry={() => refetch()} />
      </SafeAreaView>
    );

  const typeTag = itemTypeTag(item.type);
  const statusTag = itemStatusTag(item.status);
  const editable = canEditItem(item);
  const reqCount = item.pendingRequestCount ?? 0;
  const offerCount = item.pendingOfferCount ?? 0;

  let note = 'Chưa có yêu cầu nào, bạn có thể chỉnh sửa hoặc xóa bài đăng.';
  if (item.status === ItemStatus.LOCKED) note = 'Món đồ đang trong giao dịch nên không thể sửa hoặc xóa.';
  else if (item.status === ItemStatus.COMPLETED) note = 'Món đồ đã được trao xong.';
  else if (!editable) note = 'Không thể sửa hoặc xóa khi đã có yêu cầu đang xử lý.';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <PhotoGallery photos={item.photos} />
        <View style={styles.tags}>
          <StatusTag kind={typeTag.kind} label={typeTag.label} />
          <StatusTag kind={statusTag.kind} label={statusTag.label} />
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <InfoRows
          rows={[
            { label: 'Tình trạng', value: itemConditionLabel[item.condition] },
            { label: 'Địa điểm', value: item.addressText },
            { label: 'Mô tả', value: item.description },
          ]}
          footer={note}
        />
      </ScrollView>
      <View style={styles.actions}>
        {item.status === ItemStatus.AVAILABLE && item.type === ItemType.GIVEAWAY && reqCount > 0 ? (
          <Button title={`Xem ${reqCount} yêu cầu nhận đồ`} onPress={() => navigation.navigate('RequestList', { itemId })} />
        ) : null}
        {item.status === ItemStatus.AVAILABLE && offerCount > 0 ? (
          <Button title={`Xem ${offerCount} đề xuất trao đổi`} onPress={() => navigation.navigate('OfferList', { itemId })} />
        ) : null}
        {editable ? (
          <>
            <Button title="Chỉnh sửa" onPress={() => navigation.navigate('EditPost', { itemId })} />
            <Button title="Xóa bài đăng" variant="outlined" onPress={() => setDeleting(true)} />
          </>
        ) : null}
      </View>
      <DeletePostDialog
        item={deleting ? item : null}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigation.goBack()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.xl },
  tags: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontSize: fontSize.largeTitle, fontWeight: '700', color: colors.text },
  actions: { padding: spacing.screen, gap: 10 },
});
