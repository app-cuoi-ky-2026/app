import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, ErrorView, LoadingView, PhotoPlaceholder, ScreenHeader, StatusTag } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { RootScreenProps } from '../../../navigation/types';
import { ItemStatus, ItemType } from '../../../types/enums';
import { distanceKm, formatDistance } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { itemStatusTag, itemTypeTag } from '../../../utils/tags';
import { useAuth } from '../../account/AuthContext';
import { InfoRows } from '../components/InfoRows';
import { PhotoGallery } from '../components/PhotoGallery';
import { useItem } from '../hooks/useItems';
import { useCurrentLocation } from '../hooks/useCurrentLocation';

/**
 * F2.1 / F3.1 Chi tiết bài đăng cho người xem (khung do Thành viên 1 viết, mục 6.4).
 * Bài Tặng: nút "Gửi yêu cầu nhận đồ" mở ConfirmRequest (TV2).
 * Bài Trao đổi: nút "Đề xuất trao đổi" mở PickMyItem (TV3).
 */
export default function ItemDetailScreen({ navigation, route }: RootScreenProps<'ItemDetail'>) {
  const { itemId } = route.params;
  const { user } = useAuth();
  const { coords } = useCurrentLocation();
  const { data: item, isPending, error, refetch } = useItem(itemId);

  // Chủ bài xem bài của mình thì chuyển sang màn quản lý bài
  useEffect(() => {
    if (item && user && item.ownerId === user._id) navigation.replace('MyPostDetail', { itemId });
  }, [item, user, itemId, navigation]);

  const header = <ScreenHeader title="Chi tiết món đồ" onBack={() => navigation.goBack()} />;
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
  const available = item.status === ItemStatus.AVAILABLE;
  const dist = coords ? formatDistance(distanceKm(coords.lat, coords.lng, item.lat, item.lng)) : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <PhotoGallery photos={item.photos} />
        <View style={styles.tags}>
          <StatusTag kind={typeTag.kind} label={typeTag.label} />
          {/* Cùng kiểu nhãn trạng thái với màn Bài đăng của tôi (utils/tags.ts) */}
          <StatusTag kind={statusTag.kind} label={statusTag.label} />
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <InfoRows
          rows={[
            { label: 'Tình trạng', value: item.condition },
            { label: 'Địa điểm', value: dist ? `Cách bạn ${dist} · ${item.addressText}` : item.addressText },
            { label: 'Mô tả', value: item.description },
          ]}
        />
        <Card style={styles.owner}>
          <PhotoPlaceholder uri={item.owner?.avatar} label="" style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.ownerName}>{item.owner?.fullname ?? 'Người đăng'}</Text>
            <Text style={styles.ownerNote}>Số điện thoại hiển thị sau khi giao dịch được chấp nhận</Text>
          </View>
        </Card>
      </ScrollView>
      <View style={styles.actions}>
        {!available ? (
          <View style={styles.unavailable}>
            <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
            <Text style={styles.unavailableText}>Món đồ này không còn khả dụng.</Text>
          </View>
        ) : item.myOfferId || item.myRequestId ? (
          // Đã gửi rồi: báo ngay ở đây và mở lại yêu cầu/đề xuất đã gửi, không cho gửi lần nữa
          <View style={styles.sent}>
            <View style={styles.sentNote}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.primary} />
              <Text style={styles.sentText}>
                {item.myOfferId
                  ? 'Bạn đã gửi đề xuất trao đổi cho món đồ này.'
                  : 'Bạn đã gửi yêu cầu nhận món đồ này.'}
              </Text>
            </View>
            <Button
              title={item.myOfferId ? 'Xem đề xuất đã gửi' : 'Xem yêu cầu đã gửi'}
              variant="outlined"
              onPress={() =>
                item.myOfferId
                  ? navigation.navigate('OfferDetail', { offerId: item.myOfferId })
                  : navigation.navigate('RequestDetail', { requestId: item.myRequestId as string })
              }
            />
          </View>
        ) : item.type === ItemType.GIVEAWAY ? (
          <Button title="Gửi yêu cầu nhận đồ" onPress={() => navigation.navigate('ConfirmRequest', { itemId })} />
        ) : (
          <Button title="Đề xuất trao đổi" onPress={() => navigation.navigate('PickMyItem', { itemId })} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.xl },
  tags: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: fontSize.largeTitle, fontWeight: '700', color: colors.text },
  owner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  ownerName: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  ownerNote: { fontSize: fontSize.caption, color: colors.textMuted },
  actions: { padding: spacing.screen },
  unavailable: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48 },
  unavailableText: { fontSize: fontSize.body, color: colors.textMuted },
  sent: { gap: spacing.sm },
  sentNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  sentText: { fontSize: fontSize.body, color: colors.text },
});
