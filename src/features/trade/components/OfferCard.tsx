import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, PhotoPlaceholder, StatusTag } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { Offer } from '../../../types/models';
import { offerStatusTag } from '../../../utils/tags';

/** Thẻ hiển thị đề xuất trao đổi */
export function OfferCard({
  offer,
  onPress,
  title,
  subtitle,
  footer,
}: {
  offer: Offer;
  onPress?: () => void;
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
}) {
  const tag = offerStatusTag(offer.status);
  const mainTitle = title ?? offer.itemX?.title ?? 'Món đồ';
  const subText = subtitle ?? `đổi bằng ${offer.itemY?.title ?? 'món đồ'}`;

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <View style={styles.thumbs}>
          <PhotoPlaceholder uri={offer.itemX?.photos?.[0]?.url} label="X" style={styles.thumb} />
          <Ionicons name="swap-horizontal" size={16} color={colors.text} />
          <PhotoPlaceholder uri={offer.itemY?.photos?.[0]?.url} label="Y" style={styles.thumb} />
        </View>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {mainTitle}
          </Text>
          <Text style={styles.sub} numberOfLines={2}>
            {subText}
          </Text>
        </View>
      </View>
      <StatusTag kind={tag.kind} label={tag.label} />
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  thumbs: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  thumb: { width: 56, height: 56 },
  info: { flex: 1, gap: spacing.xs, justifyContent: 'center' },
  title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
  sub: { fontSize: fontSize.caption, color: colors.textMuted },
});
