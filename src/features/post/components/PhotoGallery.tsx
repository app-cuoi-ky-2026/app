import React, { useState } from 'react';
import { Image, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { PhotoPlaceholder } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { ItemPhoto } from '../../../types/models';
import { resolveImageUrl } from '../../../utils/format';

/** Ảnh lớn của bài đăng, vuốt ngang khi có nhiều ảnh */
export function PhotoGallery({ photos }: { photos: ItemPhoto[] }) {
  const { width } = useWindowDimensions();
  const w = width - spacing.screen * 2;
  const h = Math.round(w * 0.62);
  const [index, setIndex] = useState(0);

  if (!photos.length) return <PhotoPlaceholder label="Ảnh món đồ" style={{ width: w, height: h, borderRadius: 14 }} />;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / w));

  return (
    <View>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} style={{ width: w, borderRadius: 14 }}>
        {photos.map((p) => (
          <Image key={p._id} source={{ uri: resolveImageUrl(p.url) }} style={{ width: w, height: h, backgroundColor: colors.placeholder }} resizeMode="cover" />
        ))}
      </ScrollView>
      {photos.length > 1 ? (
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {index + 1}/{photos.length}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { position: 'absolute', right: 10, bottom: 10, backgroundColor: colors.overlay, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  counterText: { color: colors.onPrimary, fontSize: fontSize.label },
});
