import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, PhotoPlaceholder, StatusTag, TagKind } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { Item } from '../../../types/models';

type SideProps = {
  label: string;
  tagKind?: TagKind;
  item?: Item | null;
  onPress?: () => void;
};

/** Một thẻ món đồ trong cặp trao đổi */
function TradeItemBox({ label, tagKind = 'trade', item, onPress }: SideProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <StatusTag kind={tagKind} label={label} />
      <PhotoPlaceholder uri={item?.photos?.[0]?.url} style={styles.photo} />
      <Text style={styles.title} numberOfLines={2}>
        {item?.title ?? 'Món đồ'}
      </Text>
      {item?.condition ? (
        <Text style={styles.condition} numberOfLines={1}>
          {item.condition}
        </Text>
      ) : null}
    </Card>
  );
}

/** Hiển thị song song hai món trao đổi X ⇄ Y */
export function TradePairCards({ left, right }: { left: SideProps; right: SideProps }) {
  return (
    <View style={styles.row}>
      <TradeItemBox {...left} />
      <Ionicons name="swap-horizontal" size={20} color={colors.text} />
      <TradeItemBox {...right} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  card: { flex: 1, alignSelf: 'stretch', gap: spacing.sm },
  photo: { width: '100%', aspectRatio: 1 },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  condition: { fontSize: fontSize.caption, color: colors.textMuted },
});
