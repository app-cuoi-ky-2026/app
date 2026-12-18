import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { ItemType } from '../../../types/enums';
import { Txn } from '../../../types/models';
import { isOwnerOf, sidesOf } from '../utils';

/** Cặp món đồ của giao dịch: Trao đổi hiện "Món của bạn (X)" và "Món nhận về (Y)"; Tặng hiện một món */
export function TxnItemsPair({ txn, myId }: { txn: Txn; myId?: string }) {
  const { mine, theirs } = sidesOf(txn, myId);
  if (txn.type === ItemType.GIVEAWAY) {
    const item = txn.items?.[0]?.item;
    return (
      <Card>
        <Text style={styles.title}>{item?.title ?? 'Món đồ'}</Text>
        <Text style={styles.caption}>{isOwnerOf(txn, myId) ? 'Món bạn tặng' : 'Món bạn nhận'}</Text>
      </Card>
    );
  }
  const mark = isOwnerOf(txn, myId) ? ['(X)', '(Y)'] : ['(Y)', '(X)'];
  return (
    <Card style={styles.pair}>
      <View style={styles.side}>
        <Text style={styles.title}>{mine?.title ?? 'Món đồ'}</Text>
        <Text style={styles.caption}>Món của bạn {mark[0]}</Text>
      </View>
      <Ionicons name="swap-horizontal" size={22} color={colors.text} />
      <View style={[styles.side, styles.right]}>
        <Text style={[styles.title, styles.rightText]}>{theirs?.title ?? 'Món đồ'}</Text>
        <Text style={[styles.caption, styles.rightText]}>Món nhận về {mark[1]}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  side: { flex: 1 },
  right: { alignItems: 'flex-end' },
  rightText: { textAlign: 'right' },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  caption: { fontSize: fontSize.caption, color: colors.textMuted, marginTop: 2 },
});
