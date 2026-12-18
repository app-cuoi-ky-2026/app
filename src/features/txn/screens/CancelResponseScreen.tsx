import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Card, ErrorView, LoadingView, ScreenHeader, StatusTag, useToast } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { ErrorCode, TxnStatus } from '../../../types/enums';
import { formatTimeAgo } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/messages';
import { txnStatusTag } from '../../../utils/tags';
import { useAuth } from '../../account/AuthContext';
import { useRespondCancel, useTxn } from '../hooks/useTransactions';
import { txnTitle } from '../utils';

/** F4.4 Xử lý yêu cầu hủy: người đăng (A) chấp nhận hoặc từ chối yêu cầu hủy của người nhận (B) */
export default function CancelResponseScreen({ navigation, route }: RootScreenProps<'CancelResponse'>) {
  const { txnId } = route.params;
  const { user } = useAuth();
  const toast = useToast();
  const query = useTxn(txnId);
  const respond = useRespondCancel();
  const txn = query.data;

  if (query.isPending) return <LoadingView />;
  if (!txn) return <ErrorView message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />;

  const canRespond = txn.actions?.canRespondCancel ?? false;
  const tag = txnStatusTag(txn.status);
  const ago = txn.cancelRequestedAt ? formatTimeAgo(txn.cancelRequestedAt) : '';

  /** Gửi phản hồi: chấp nhận thì sang màn "đã hủy", từ chối thì quay lại chi tiết */
  const answer = async (accept: boolean) => {
    try {
      const res = await respond.mutateAsync({ id: txnId, accept });
      if (res.status === TxnStatus.CANCELLED) navigation.replace('TxnResult', { txnId, result: 'CANCELLED' });
      else {
        toast.show('Đã từ chối yêu cầu hủy');
        navigation.goBack();
      }
    } catch (err) {
      toast.show(getErrorMessage(err, { [ErrorCode.INVALID_STATE]: 'Yêu cầu hủy này không còn chờ phản hồi.' }));
      void query.refetch();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Yêu cầu hủy giao dịch" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Card style={styles.row}>
          <Avatar name={txn.counterpart?.fullname} size={52} />
          <View style={styles.flex}>
            <Text style={styles.name}>{txn.counterpart?.fullname ?? 'Đối phương'}</Text>
            <Text style={styles.caption}>Gửi yêu cầu hủy {ago ? ago.charAt(0).toLowerCase() + ago.slice(1) : ''}</Text>
          </View>
        </Card>
        <Card>
          <Text style={styles.title}>{txnTitle(txn, user?._id)}</Text>
          <View style={styles.tag}>
            <StatusTag kind={tag.kind} label={tag.label} />
          </View>
        </Card>
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            {canRespond
              ? 'Nếu bạn không phản hồi trong 24 giờ, hệ thống sẽ tự động chấp nhận yêu cầu hủy. Khi hủy, các món đồ được mở khóa.'
              : 'Yêu cầu hủy này không còn chờ phản hồi.'}
          </Text>
        </View>
      </View>
      {canRespond ? (
        <View style={styles.footer}>
          <Button title="Chấp nhận hủy" loading={respond.isPending} onPress={() => void answer(true)} />
          <Button title="Từ chối" variant="outlined" disabled={respond.isPending} onPress={() => void answer(false)} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.screen, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  name: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  caption: { fontSize: fontSize.caption, color: colors.textMuted, marginTop: 2 },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  tag: { flexDirection: 'row', marginTop: spacing.sm },
  banner: { backgroundColor: colors.tagPendingBg, borderRadius: radius.card, padding: spacing.md },
  bannerText: { color: colors.tagPendingText, fontSize: fontSize.body },
  footer: { padding: spacing.screen, gap: spacing.sm },
});