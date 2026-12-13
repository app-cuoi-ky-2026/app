import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize } from '../theme';
import { Item } from '../types/models';
import { formatDistance } from '../utils/format';
import { itemTypeTag } from '../utils/tags';
import type { TagKind } from './StatusTag';
import { Card } from './Card';
import { PhotoPlaceholder } from './PhotoPlaceholder';
import { StatusTag } from './StatusTag';

/** Một dòng món đồ: ảnh, tên, nhãn hình thức, tình trạng · khoảng cách */
export function ItemCard({
  item,
  onPress,
  footer,
  tags,
  extraTags,
  highlighted,
  subtitle,
}: {
  item: Item;
  onPress?: () => void;
  /** Nội dung thêm dưới thẻ (ví dụ nút Sửa / Xóa) */
  footer?: React.ReactNode;
  /** Thay nhãn mặc định (hình thức) bằng nhãn khác */
  tags?: React.ReactNode;
  /** Nhãn thêm sau nhãn hình thức, ví dụ "Bài của bạn", "Đã gửi đề xuất" (phần tử null bị bỏ qua) */
  extraTags?: ({ kind: TagKind; label: string } | null)[];
  /** Viền màu chính để nổi bật thẻ (dùng cho bài của tôi ở trang chủ) */
  highlighted?: boolean;
  /** Thay dòng phụ mặc định (tình trạng · khoảng cách) */
  subtitle?: string | null;
}) {
  const typeTag = itemTypeTag(item.type);
  const dist = formatDistance(item.distanceKm);
  const sub =
    subtitle !== undefined
      ? subtitle
      : [item.condition, dist ? `cách ${dist}` : null].filter(Boolean).join(' · ');
  return (
    <Card onPress={onPress} style={[styles.card, highlighted && styles.highlighted]}>
      <View style={styles.row}>
        <PhotoPlaceholder uri={item.photos?.[0]?.url} style={styles.photo} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.tags}>
            {tags ?? <StatusTag kind={typeTag.kind} label={typeTag.label} />}
            {extraTags?.map((t) => (t ? <StatusTag key={t.label} kind={t.kind} label={t.label} /> : null))}
          </View>
          {sub ? (
            <Text style={styles.sub} numberOfLines={1}>
              {sub}
            </Text>
          ) : null}
        </View>
      </View>
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  highlighted: { borderColor: colors.primary, borderWidth: 1.5 },
  row: { flexDirection: 'row', gap: 12 },
  photo: { width: 76, height: 76 },
  info: { flex: 1, gap: 6, justifyContent: 'center' },
  title: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
  tags: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  sub: { fontSize: fontSize.caption, color: colors.textMuted },
});
