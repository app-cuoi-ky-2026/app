import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { CancelStatus, ErrorCode, TxnStatus } from '../../../types/enums';
import { Txn } from '../../../types/models';
import { getErrorMessage, itemTypeLabel } from '../../../utils/messages';
import { txnStatusTag } from '../../../utils/tags';
import { useAuth } from '../../account/AuthContext';
import { CancelRequestDialog } from '../components/CancelRequestDialog';
import { ConfirmCompleteDialog } from '../components/ConfirmCompleteDialog';
import { TxnItemsPair } from '../components/TxnItemsPair';
import { TxnStepper } from '../components/TxnStepper';
import { useArrived, useCancelDirect, useConfirm, useRequestCancel, useTxn } from '../hooks/useTransactions';
import { formatRemaining, isOwnerOf, otherParty } from '../utils';

type Dialog = 'confirm' | 'cancel' | 'direct' | null;

/** Câu thông báo riêng cho INVALID_STATE trong giao dịch (câu chung nói về sửa/xóa bài) */
const TXN_ERRORS = { [ErrorCode.INVALID_STATE]: 'Giao dịch vừa đổi trạng thái. Vui lòng xem lại thông tin mới.' };

/** F4.2 và F4.6 Chi tiết giao dịch: nội dung và nút đổi theo trạng thái và vai trò (A hoặc B) */
export default function TxnDetailScreen({ navigation, route }: RootScreenProps<'TxnDetail'>) {
  const { txnId } = route.params;
  const { user } = useAuth();
  const toast = useToast();
  const query = useTxn(txnId);
  const arrived = useArrived();
  const confirm = useConfirm();
  const requestCancel = useRequestCancel();
  const cancelDirect = useCancelDirect();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const txn = query.data;
  if (query.isPending) return <LoadingView />;
  if (!txn) return <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />;

  const act = txn.actions;
  const isA = isOwnerOf(txn, user?._id);
  const other = otherParty(txn, user?._id);
  const tag = txnStatusTag(txn.status);
  const open = txn.status === TxnStatus.WAITING_HANDOVER || txn.status === TxnStatus.WAITING_CONFIRM;
  const rem = txn.deadlineAt ? formatRemaining(txn.deadlineAt, now) : null;
  // Câu đếm ngược; hết hạn (chờ hệ thống quét) hoặc không có hạn thì không ghi "còn ..."
  const left = rem && rem !== 'đang xử lý' ? ` Còn ${rem}.` : ' Hệ thống đang xử lý.';

  /** Chạy thao tác; giao dịch kết thúc thì sang màn kết quả, ngược lại ở lại màn */
  const run = async (fn: () => Promise<Txn>, okMessage?: string) => {
    try {
      const res = await fn();
      setDialog(null);
      if (res.status === TxnStatus.COMPLETED || res.status === TxnStatus.CANCELLED) {
        navigation.replace('TxnResult', { txnId, result: res.status });
      } else if (okMessage) {
        toast.show(okMessage);
      }
    } catch (err) {
      setDialog(null);
      toast.show(getErrorMessage(err, TXN_ERRORS));
      void query.refetch();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Chi tiết giao dịch" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.statusRow}>
            <StatusTag kind={tag.kind} label={tag.label} />
            <Text style={styles.type}>{itemTypeLabel[txn.type]}</Text>
          </View>
          {txn.status !== TxnStatus.CANCELLED ? <TxnStepper status={txn.status} /> : null}
        </Card>

        <TxnItemsPair txn={txn} myId={user?._id} />

        {open && other ? (
          <Card>
            <Text style={styles.caption}>Liên hệ để thống nhất thời gian và địa điểm</Text>
            <View style={styles.contact}>
              <Avatar name={other.fullname} size={52} />
              <View>
                <Text style={styles.name}>{other.fullname}</Text>
                <Text style={styles.phone}>{other.phone ?? 'Chưa có số điện thoại'}</Text>
              </View>
            </View>
            {other.phone ? (
              <Button title="Gọi điện" variant="outlined" onPress={() => void Linking.openURL(`tel:${other.phone}`)} />
            ) : null}
          </Card>
        ) : null}

        {txn.status === TxnStatus.WAITING_HANDOVER && txn.arrivedAt && txn.cancelStatus !== CancelStatus.REQUESTED ? (
          <Banner>
            {txn.arrivedUserId === user?._id ? 'Bạn đã báo đã đến điểm hẹn.' : 'Đối phương đã báo đã đến điểm hẹn.'}
            {left} Quá hạn mà bên kia chưa xuất hiện, giao dịch sẽ bị hủy.
          </Banner>
        ) : null}

        {txn.status === TxnStatus.WAITING_HANDOVER && txn.cancelStatus === CancelStatus.REQUESTED ? (
          <Banner>
            {isA
              ? 'Đối phương đã gửi yêu cầu hủy giao dịch.'
              : 'Bạn đã gửi yêu cầu hủy, đang chờ người đăng phản hồi.'}{' '}
            {left} Quá hạn hệ thống tự chấp nhận hủy.
          </Banner>
        ) : null}
        {txn.status === TxnStatus.WAITING_HANDOVER && txn.cancelStatus === CancelStatus.REJECTED && !isA ? (
          <Banner>Người đăng đã từ chối yêu cầu hủy của bạn.</Banner>
        ) : null}
        {act?.canRespondCancel ? (
          <Button title="Xử lý yêu cầu hủy" onPress={() => navigation.navigate('CancelResponse', { txnId })} />
        ) : null}

        {txn.status === TxnStatus.WAITING_CONFIRM ? (
          <Banner>
            {act?.myConfirmed
              ? `Bạn đã xác nhận hoàn thành. Hệ thống chờ đối phương xác nhận.${left} Quá hạn, bạn được quyền hoàn tất giao dịch.`
              : `Đối phương đã xác nhận bàn giao. Hãy xác nhận.${left} Quá hạn, họ được quyền hoàn tất giao dịch.`}
          </Banner>
        ) : null}

        {txn.status === TxnStatus.WAITING_HANDOVER && !txn.arrivedAt && isA ? (
          <Text style={styles.note}>Nếu đối phương không đến sau thời gian chờ, bạn có thể hủy giao dịch.</Text>
        ) : null}
        {txn.status === TxnStatus.WAITING_CONFIRM ? (
          <Text style={styles.note}>Đã bàn giao thực tế nên giao dịch không thể hủy.</Text>
        ) : null}
        {txn.status === TxnStatus.COMPLETED ? <Text style={styles.note}>Giao dịch đã hoàn thành.</Text> : null}
        {txn.status === TxnStatus.CANCELLED ? (
          <Text style={styles.note}>Giao dịch đã hủy, các món đồ liên quan đã được mở khóa.</Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {act?.canConfirm ? (
          <Button title="Đã bàn giao – Xác nhận hoàn thành" onPress={() => setDialog('confirm')} />
        ) : txn.status === TxnStatus.WAITING_CONFIRM && act?.myConfirmed ? (
          <Button title="Đang chờ đối phương xác nhận" disabled />
        ) : null}
        {act?.canArrive ? (
          <Button
            title="Tôi đã đến điểm hẹn"
            variant="outlined"
            loading={arrived.isPending}
            onPress={() => void run(() => arrived.mutateAsync(txnId), 'Đã ghi nhận bạn đã đến điểm hẹn')}
          />
        ) : null}
        {act?.canCancelDirect ? (
          <Button title="Hủy vì đối phương không đến" variant="outlined" onPress={() => setDialog('direct')} />
        ) : null}
        {act?.canRequestCancel ? (
          <Button title="Yêu cầu hủy giao dịch" variant="outlined" onPress={() => setDialog('cancel')} />
        ) : null}
        {txn.status === TxnStatus.WAITING_HANDOVER ? (
          <Text style={styles.foot}>Sau khi bàn giao thực tế, giao dịch không thể hủy.</Text>
        ) : null}
      </View>

      <ConfirmCompleteDialog
        visible={dialog === 'confirm'}
        loading={confirm.isPending}
        onCancel={() => setDialog(null)}
        onConfirm={() => void run(() => confirm.mutateAsync(txnId), 'Đã xác nhận, chờ đối phương xác nhận')}
      />
      <CancelRequestDialog
        visible={dialog === 'cancel'}
        loading={requestCancel.isPending}
        onCancel={() => setDialog(null)}
        onConfirm={() => void run(() => requestCancel.mutateAsync(txnId), 'Đã gửi yêu cầu hủy')}
      />
      <ConfirmDialog
        visible={dialog === 'direct'}
        title="Hủy giao dịch?"
        message="Đối phương không đến sau thời gian chờ. Giao dịch sẽ bị hủy và các món đồ được mở khóa."
        confirmText="Hủy giao dịch"
        cancelText="Quay lại"
        loading={cancelDirect.isPending}
        onCancel={() => setDialog(null)}
        onConfirm={() => void run(() => cancelDirect.mutateAsync(txnId))}
      />
    </SafeAreaView>
  );
}

function Banner({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, gap: spacing.md },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  type: { fontSize: fontSize.caption, color: colors.textMuted },
  caption: { fontSize: fontSize.body, color: colors.textMuted },
  contact: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.md },
  name: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  phone: { fontSize: fontSize.body, color: colors.text, marginTop: 2 },
  banner: { backgroundColor: colors.tagPendingBg, borderRadius: radius.card, padding: spacing.md, borderWidth: 1, borderColor: colors.tagPendingText + '33' },
  bannerText: { color: colors.tagPendingText, fontSize: fontSize.body },
  note: { fontSize: fontSize.caption, color: colors.textMuted },
  footer: { padding: spacing.screen, gap: spacing.sm },
  foot: { fontSize: fontSize.caption, color: colors.textMuted, textAlign: 'center' },
});