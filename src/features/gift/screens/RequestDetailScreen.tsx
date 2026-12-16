import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  ErrorView,
  ItemCard,
  LoadingView,
  ScreenHeader,
  StatusTag,
  useToast,
} from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { RequestStatus } from '../../../types/enums';
import { getErrorMessage } from '../../../utils/messages';
import { requestStatusTag } from '../../../utils/tags';
import { useAuth } from '../../account/AuthContext';
import { AcceptRequestDialog } from '../components/AcceptRequestDialog';
import { useRejectRequest, useRequest, useWithdrawRequest } from '../hooks/useRequests';

/** Câu giải thích ở khung lưu ý theo vai trò và trạng thái yêu cầu */
function getNoticeText(status: RequestStatus, isOwner: boolean): string {
  switch (status) {
    case RequestStatus.PENDING:
      return isOwner
        ? 'Khi bạn chấp nhận, bài đăng sẽ bị khóa và các yêu cầu còn lại tự động bị từ chối.'
        : 'Yêu cầu đang chờ người đăng xử lý. Bạn có thể rút yêu cầu khi chưa được chấp nhận.';
    case RequestStatus.ACCEPTED:
      return 'Yêu cầu đã được chấp nhận. Bạn có thể theo dõi tại mục Giao dịch.';
    case RequestStatus.REJECTED:
      return 'Yêu cầu này đã bị từ chối.';
    case RequestStatus.WITHDRAWN:
      return 'Yêu cầu này đã được rút.';
  }
}

/** F2.7 Chi tiết yêu cầu nhận đồ: chủ bài chấp nhận hoặc từ chối, người gửi rút yêu cầu */
export default function RequestDetailScreen({ navigation, route }: RootScreenProps<'RequestDetail'>) {
  const { requestId } = route.params;
  const { user } = useAuth();
  const toast = useToast();

  const query = useRequest(requestId);
  const rejectRequest = useRejectRequest();
  const withdrawRequest = useWithdrawRequest();

  const [acceptOpen, setAcceptOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const header = <ScreenHeader title="Chi tiết yêu cầu" onBack={() => navigation.goBack()} />;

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

  const request = query.data;
  const isOwner = !!user && request.item?.ownerId === user._id;
  const isRequester = !!user && request.requesterId === user._id;
  const isPending = request.status === RequestStatus.PENDING;

  // Chủ bài nhìn thấy người gửi; người gửi nhìn thấy chủ bài
  const counterpart = isOwner ? request.requester : request.item?.owner;
  const subtitle = isOwner ? 'Người gửi yêu cầu nhận đồ' : 'Chủ món đồ bạn muốn nhận';
  const tag = requestStatusTag(request.status);

  const handleReject = () => {
    rejectRequest.mutate(request._id, {
      onSuccess: () => {
        setRejectOpen(false);
        toast.show('Đã từ chối yêu cầu.', 'info');
        if (navigation.canGoBack()) navigation.goBack();
      },
      onError: (err) => {
        setRejectOpen(false);
        toast.show(getErrorMessage(err));
      },
    });
  };

  const handleWithdraw = () => {
    withdrawRequest.mutate(request._id, {
      onSuccess: () => {
        setWithdrawOpen(false);
        toast.show('Đã rút yêu cầu.', 'info');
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
          <Avatar name={counterpart?.fullname} url={counterpart?.avatar} size={44} />
          <View style={styles.personInfo}>
            <Text style={styles.personName} numberOfLines={1}>
              {counterpart?.fullname ?? 'Người dùng'}
            </Text>
            <Text style={styles.personSub}>{subtitle}</Text>
          </View>
          {!isPending ? <StatusTag kind={tag.kind} label={tag.label} /> : null}
        </Card>

        {request.item ? (
          <ItemCard
            item={request.item}
            onPress={() => navigation.navigate('ItemDetail', { itemId: request.item!._id })}
          />
        ) : null}

        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>{getNoticeText(request.status, isOwner)}</Text>
        </View>
      </ScrollView>

      {isOwner && isPending ? (
        <View style={styles.actions}>
          <Button title="Chấp nhận" disabled={rejectRequest.isPending} onPress={() => setAcceptOpen(true)} />
          <Button
            title="Từ chối"
            variant="outlined"
            loading={rejectRequest.isPending}
            onPress={() => setRejectOpen(true)}
          />
        </View>
      ) : null}

      {isRequester && isPending ? (
        <View style={styles.actions}>
          <Button
            title="Rút yêu cầu"
            variant="outlined"
            loading={withdrawRequest.isPending}
            onPress={() => setWithdrawOpen(true)}
          />
        </View>
      ) : null}

      {request.status === RequestStatus.ACCEPTED ? (
        <View style={styles.actions}>
          <Button
            title="Xem giao dịch"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Transactions' })}
          />
        </View>
      ) : null}

      <AcceptRequestDialog request={acceptOpen ? request : null} onClose={() => setAcceptOpen(false)} />

      <ConfirmDialog
        visible={rejectOpen}
        title="Từ chối yêu cầu?"
        message="Người gửi sẽ nhận được thông báo yêu cầu đã bị từ chối."
        confirmText="Từ chối"
        loading={rejectRequest.isPending}
        onCancel={() => setRejectOpen(false)}
        onConfirm={handleReject}
      />

      <ConfirmDialog
        visible={withdrawOpen}
        title="Rút yêu cầu này?"
        message="Bạn có thể gửi lại yêu cầu nếu món đồ vẫn còn khả dụng."
        confirmText="Rút yêu cầu"
        loading={withdrawRequest.isPending}
        onCancel={() => setWithdrawOpen(false)}
        onConfirm={handleWithdraw}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.xl },
  personCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  personInfo: { flex: 1, gap: 2 },
  personName: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  personSub: { fontSize: fontSize.caption, color: colors.textMuted },
  noticeBox: {
    backgroundColor: colors.tagGiftBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.md,
  },
  noticeText: { fontSize: fontSize.caption, color: colors.tagGiftText, lineHeight: 20 },
  actions: { padding: spacing.screen, gap: spacing.sm },
});
