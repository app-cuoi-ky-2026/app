import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, PhotoPlaceholder, StatusTag } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { Txn } from '../../../types/models';
import { itemTypeLabel } from '../../../utils/messages';
import { txnStatusTag } from '../../../utils/tags';
import { sidesOf, txnTitle } from '../utils';

/** Thẻ giao dịch trong danh sách F4.1: ảnh, tên món, hình thức và nhãn trạng thái */
export function TxnCard({ txn, myId, onPress }: { txn: Txn; myId?: string; onPress: () => void }) {
  const tag = txnStatusTag(txn.status);
  const { mine, theirs } = sidesOf(txn, myId);
  const photo = (mine ?? theirs)?.photos?.[0]?.url ?? txn.items?.[0]?.item?.photos?.[0]?.url;
  return (
    <Card onPress={onPress} style={styles.card}>
      <PhotoPlaceholder uri={photo} style={styles.photo} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {txnTitle(txn, myId)}
        </Text>
        <Text style={styles.type}>{itemTypeLabel[txn.type]}</Text>
        <View style={styles.tags}>
          <StatusTag kind={tag.kind} label={tag.label} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md, padding: spacing.md },
  photo: { width: 80, height: 80 },
  body: { flex: 1, gap: 4, justifyContent: 'center' },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  type: { fontSize: fontSize.caption, color: colors.textMuted },
  tags: { flexDirection: 'row', marginTop: 2 },
});
