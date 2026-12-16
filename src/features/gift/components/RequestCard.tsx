import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, PhotoPlaceholder, StatusTag } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { GiftRequest } from '../../../types/models';
import { formatTimeAgo } from '../../../utils/format';
import { requestStatusTag } from '../../../utils/tags';

/** Thẻ một yêu cầu nhận đồ: ảnh và tên món, người đăng, thời gian gửi, nhãn trạng thái, nút ở footer */
export function RequestCard({
  request,
  onPress,
  footer,
}: {
  request: GiftRequest;
  onPress?: () => void;
  footer?: React.ReactNode;
}) {
  const tag = requestStatusTag(request.status);
  const ownerName = request.item?.owner?.fullname;
  const sub = [ownerName ? `Từ ${ownerName}` : null, `Gửi ${formatTimeAgo(request.createdAt).toLowerCase()}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <PhotoPlaceholder uri={request.item?.photos?.[0]?.url} style={styles.photo} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {request.item?.title ?? 'Món đồ'}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {sub}
          </Text>
          <StatusTag kind={tag.kind} label={tag.label} />
        </View>
      </View>
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  photo: { width: 76, height: 76 },
  info: { flex: 1, gap: 6, justifyContent: 'center' },
  title: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
  sub: { fontSize: fontSize.caption, color: colors.textMuted },
});
