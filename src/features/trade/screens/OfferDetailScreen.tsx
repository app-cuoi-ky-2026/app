import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  ErrorView,
  LoadingView,
  ScreenHeader,
  StatusTag,
  useToast,
} from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { OfferStatus } from '../../../types/enums';
import { Offer } from '../../../types/models';
import { distanceKm, formatDistance } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { offerStatusTag } from '../../../utils/tags';
import { useAuth } from '../../account/AuthContext';
import { useCurrentLocation } from '../../post/hooks/useCurrentLocation';
import { AcceptOfferDialog } from '../components/AcceptOfferDialog';
import { TradePairCards } from '../components/TradePairCards';
import { useOffer, useRejectOffer, useWithdrawOffer } from '../hooks/useOffers';

/** Thông điệp giải thích ở khung lưu ý theo vai trò và trạng thái đề xuất */
function getNoticeText(offer: Offer, isOwner: boolean): string {
  if (offer.status === OfferStatus.PENDING) {
    return isOwner
      ? 'Khi bạn chấp nhận, cả hai món đồ sẽ bị khóa. Các đề xuất khác liên quan đến một trong hai món này sẽ không thể chấp nhận.'
      : 'Đề xuất đang chờ người đăng phản hồi. Bạn có thể rút đề xuất bất cứ lúc nào trước khi được chấp nhận.';
  }
  switch (offer.status) {
    case OfferStatus.ACCEPTED:
      return 'Đề xuất đã được chấp nhận và cả hai món đồ đã bị khóa. Bạn có thể theo dõi tại mục Giao dịch.';
    case OfferStatus.REJECTED:
      return 'Đề xuất này đã bị từ chối.';
    case OfferStatus.WITHDRAWN:
      return 'Đề xuất này đã được rút lại.';
    case OfferStatus.INVALID:
      return 'Đề xuất không còn hiệu lực do một trong hai món đồ đã bị khóa.';
  }
}

/** Chi tiết đề xuất trao đổi – chức năng chấp nhận/từ chối (chủ post) và rút đề xuất (người gửi) */
export default function OfferDetailScreen({ navigation, route }: RootScreenProps<'OfferDetail'>) {
  const { offerId } = route.params;
  const { user } = useAuth();
  const { coords } = useCurrentLocation();
  const toast = useToast();

  const query = useOffer(offerId);
  const rejectOffer = useRejectOffer();
  const withdrawOffer = useWithdrawOffer();

  const [acceptOpen, setAcceptOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const header = <ScreenHeader title="Chi tiết đề xuất" onBack={() => navigation.goBack()} />;

  if (query.isPending) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (query.isError || !query.data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />
      </SafeAreaView>
    );
  }

  const offer = query.data;
  const isOwner = !!user && offer.itemX?.ownerId === user._id;
  const isOfferer = !!user && offer.offererId === user._id;
  const isPending = offer.status === OfferStatus.PENDING;

  // Xử lý hiển thị người gửi đề xuất (đối với chủ post), chủ post (đối với người gửi)
  const counterpart = isOwner ? offer.offerer : offer.itemX?.owner;
  const targetItem = isOwner ? offer.itemY : offer.itemX;
  const km =
    coords && targetItem
      ? distanceKm(coords.lat, coords.lng, targetItem.lat, targetItem.lng)
      : offer.itemX && offer.itemY
        ? distanceKm(offer.itemX.lat, offer.itemX.lng, offer.itemY.lat, offer.itemY.lng)
        : null;
  const distText = formatDistance(km);

  const baseSubtitle = isOwner ? 'Đề xuất đổi món đồ của bạn' : 'Chủ món đồ bạn muốn đổi';
  const subtitle = distText ? `${baseSubtitle} · cách ${distText}` : baseSubtitle;
  const tag = offerStatusTag(offer.status);

  const handleReject = () => {
    rejectOffer.mutate(offer._id, {
      onSuccess: () => {
        setRejectOpen(false);
        toast.show('Đã từ chối đề xuất.', 'info');
        if (navigation.canGoBack()) navigation.goBack();
      },
      onError: (err) => {
        setRejectOpen(false);
        toast.show(getErrorMessage(err));
      },
    });
  };

  const handleWithdraw = () => {
    withdrawOffer.mutate(offer._id, {
      onSuccess: () => {
        setWithdrawOpen(false);
        toast.show('Đã rút đề xuất.', 'info');
        if (navigation.canGoBack()) navigation.goBack();
      },
      onError: (err) => {
        setWithdrawOpen(false);
        toast.show(getErrorMessage(err));
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.personCard}>
          <View style={styles.personRow}>
            <Avatar name={counterpart?.fullname} url={counterpart?.avatar} size={44} />
            <View style={styles.personInfo}>
              <Text style={styles.personName} numberOfLines={1}>
                {counterpart?.fullname ?? 'Người dùng'}
              </Text>
              <Text style={styles.personSub} numberOfLines={2}>
                {subtitle}
              </Text>
            </View>
            {!isPending ? <StatusTag kind={tag.kind} label={tag.label} /> : null}
          </View>
        </Card>

        <TradePairCards
          left={{
            label: isOwner ? 'Món của bạn (X)' : 'Bạn nhận (X)',
            item: offer.itemX,
            onPress: offer.itemX
              ? () => navigation.navigate('ItemDetail', { itemId: offer.itemX!._id })
              : undefined,
          }}
          right={{
            label: isOwner ? 'Món đề xuất (Y)' : 'Bạn đưa (Y)',
            item: offer.itemY,
            onPress: offer.itemY
              ? () => navigation.navigate('ItemDetail', { itemId: offer.itemY!._id })
              : undefined,
          }}
        />

        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>{getNoticeText(offer, isOwner)}</Text>
        </View>
      </ScrollView>

      {isOwner && isPending ? (
        <View style={styles.actions}>
          <Button
            title="Chấp nhận"
            disabled={rejectOffer.isPending}
            onPress={() => setAcceptOpen(true)}
          />
          <Button
            title="Từ chối"
            variant="outlined"
            loading={rejectOffer.isPending}
            onPress={() => setRejectOpen(true)}
          />
        </View>
      ) : null}

      {isOfferer && isPending ? (
        <View style={styles.actions}>
          <Button
            title="Rút đề xuất"
            variant="outlined"
            loading={withdrawOffer.isPending}
            onPress={() => setWithdrawOpen(true)}
          />
        </View>
      ) : null}

      {offer.status === OfferStatus.ACCEPTED ? (
        <View style={styles.actions}>
          <Button
            title="Xem giao dịch"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Transactions' })}
          />
        </View>
      ) : null}

      <AcceptOfferDialog
        offer={acceptOpen ? offer : null}
        onClose={() => setAcceptOpen(false)}
        onAccepted={(txnId) => navigation.replace('TxnDetail', { txnId })}
      />

      <ConfirmDialog
        visible={rejectOpen}
        title="Từ chối đề xuất?"
        message="Người gửi sẽ nhận được thông báo đề xuất đã bị từ chối."
        confirmText="Từ chối"
        loading={rejectOffer.isPending}
        onCancel={() => setRejectOpen(false)}
        onConfirm={handleReject}
      />

      <ConfirmDialog
        visible={withdrawOpen}
        title="Rút đề xuất này?"
        message="Bạn có thể gửi lại đề xuất khác nếu món đồ vẫn còn khả dụng."
        confirmText="Rút đề xuất"
        loading={withdrawOffer.isPending}
        onCancel={() => setWithdrawOpen(false)}
        onConfirm={handleWithdraw}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.xl },
  personCard: { padding: spacing.md },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  personInfo: { flex: 1, gap: 2 },
  personName: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  personSub: { fontSize: fontSize.caption, color: colors.textMuted },
  noticeBox: {
    backgroundColor: colors.tagTradeBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.md,
  },
  noticeText: { fontSize: fontSize.caption, color: colors.tagTradeText, lineHeight: 20 },
  actions: { padding: spacing.screen, gap: spacing.sm },
});
