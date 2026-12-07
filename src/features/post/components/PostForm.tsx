import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Button, ChipGroup, FieldLabel, PhotoPlaceholder, TextField, useToast } from '../../../components';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { ItemCondition, ItemType } from '../../../types/enums';
import { Item, ItemInput } from '../../../types/models';
import { itemConditionLabel, itemTypeLabel, getErrorMessage } from '../../../utils/messages';
import { postApi } from '../../../api/postApi';
import { getCurrentCoords, reverseGeocode } from '../hooks/useCurrentLocation';

const MAX_PHOTOS = 3;
const MAX_WIDTH = 1280;

type Photo = { key: string; url?: string; localUri?: string; uploading?: boolean };

const conditionOptions = Object.values(ItemCondition).map((v) => ({ value: v, label: itemConditionLabel[v] }));
const typeOptions = Object.values(ItemType).map((v) => ({ value: v, label: itemTypeLabel[v] }));

/** Nén ảnh (rộng tối đa 1280, JPEG 0.7) trước khi gửi để nhanh và dưới 5 MB */
async function compress(asset: ImagePicker.ImagePickerAsset): Promise<string> {
  const ctx = ImageManipulator.manipulate(asset.uri);
  if (asset.width > MAX_WIDTH) ctx.resize({ width: MAX_WIDTH });
  const ref = await ctx.renderAsync();
  const out = await ref.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  return out.uri;
}

/**
 * Form dùng chung cho Tạo bài (F1.3) và Chỉnh sửa bài (F1.7).
 * Ảnh được tải lên ngay khi chọn; lúc gửi form chỉ gửi danh sách đường dẫn photoUrls.
 */
export function PostForm({
  header,
  initial,
  submitText,
  submitting,
  onSubmit,
}: {
  header: React.ReactNode;
  initial?: Item;
  submitText: string;
  submitting?: boolean;
  onSubmit: (input: ItemInput) => void;
}) {
  const toast = useToast();
  const [photos, setPhotos] = useState<Photo[]>(
    initial?.photos.map((p) => ({ key: p._id, url: p.url })) ?? [],
  );
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [condition, setCondition] = useState<ItemCondition | null>(initial?.condition ?? null);
  const [type, setType] = useState<ItemType | null>(initial?.type ?? null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    initial ? { lat: initial.lat, lng: initial.lng } : null,
  );
  const [addressText, setAddressText] = useState(initial?.addressText ?? '');
  const [locating, setLocating] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const uploading = photos.some((p) => p.uploading);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.show('Bạn cần cho phép truy cập ảnh để chọn ảnh món đồ.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos.length,
      quality: 1,
    });
    if (res.canceled) return;
    const assets = res.assets.slice(0, MAX_PHOTOS - photos.length);
    const added: Photo[] = assets.map((a, i) => ({ key: `${Date.now()}-${i}`, localUri: a.uri, uploading: true }));
    setPhotos((prev) => [...prev, ...added]);
    // Tải từng ảnh lên máy chủ
    await Promise.all(
      assets.map(async (asset, i) => {
        const key = added[i].key;
        try {
          const uri = await compress(asset);
          const url = await postApi.uploadImage({ uri, name: `photo-${key}.jpg`, type: 'image/jpeg' });
          setPhotos((prev) => prev.map((p) => (p.key === key ? { ...p, url, uploading: false } : p)));
        } catch (e) {
          setPhotos((prev) => prev.filter((p) => p.key !== key));
          toast.show(`Tải ảnh thất bại. ${getErrorMessage(e)}`);
        }
      }),
    );
  };

  const removePhoto = (key: string) => setPhotos((prev) => prev.filter((p) => p.key !== key));

  const handleUseLocation = async () => {
    setLocating(true);
    const c = await getCurrentCoords();
    if (!c) {
      setLocating(false);
      toast.show('Không lấy được vị trí. Hãy bật định vị và cho phép ứng dụng dùng vị trí.');
      return;
    }
    setCoords(c);
    const addr = await reverseGeocode(c);
    if (addr) setAddressText(addr);
    setLocating(false);
  };

  const errors = {
    // Bài mới bắt buộc có ảnh như mock UI; bài cũ (ví dụ dữ liệu mẫu) được sửa khi chưa có ảnh
    photos: !initial && photos.length === 0 ? 'Thêm ít nhất 1 ảnh' : null,
    title: !title.trim() ? 'Nhập tên món đồ' : null,
    condition: !condition ? 'Chọn tình trạng' : null,
    type: !type ? 'Chọn hình thức đăng' : null,
    location: !coords ? 'Bấm "Dùng vị trí hiện tại" để lấy vị trí' : !addressText.trim() ? 'Nhập địa chỉ' : null,
  };
  const valid = Object.values(errors).every((e) => !e);

  const submit = () => {
    if (uploading) {
      toast.show('Đang tải ảnh, vui lòng chờ.', 'info');
      return;
    }
    if (!valid || !coords || !condition || !type) {
      setShowErrors(true);
      toast.show('Vui lòng nhập đầy đủ các trường bắt buộc.');
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      condition,
      type,
      lat: coords.lat,
      lng: coords.lng,
      addressText: addressText.trim(),
      photoUrls: photos.map((p) => p.url!).filter(Boolean),
    });
  };

  const err = (k: keyof typeof errors) => (showErrors ? errors[k] : null);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <FieldLabel label="Ảnh món đồ" required={!initial} />
          <View style={styles.photos}>
            {photos.map((p, i) => (
              <View key={p.key} style={styles.photoWrap}>
                <PhotoPlaceholder uri={p.localUri ?? p.url} label={`Ảnh ${i + 1}`} style={styles.photo} />
                {p.uploading ? (
                  <View style={styles.photoLoading}>
                    <ActivityIndicator color={colors.onPrimary} />
                  </View>
                ) : (
                  <Pressable style={styles.remove} onPress={() => removePhoto(p.key)} hitSlop={8} accessibilityLabel="Xóa ảnh">
                    <Ionicons name="close" size={14} color={colors.onPrimary} />
                  </Pressable>
                )}
              </View>
            ))}
            {photos.length < MAX_PHOTOS ? (
              <Pressable style={styles.addPhoto} onPress={pickPhoto} accessibilityLabel="Thêm ảnh">
                <Text style={styles.addPhotoText}>+ Thêm ảnh</Text>
              </Pressable>
            ) : null}
          </View>
          {err('photos') ? <Text style={styles.error}>{err('photos')}</Text> : null}
        </View>

        <TextField
          label="Tên món đồ"
          required
          placeholder="Ví dụ: Xe đạp trẻ em"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          error={err('title')}
        />
        <TextField
          label="Mô tả"
          placeholder="Kích thước, thời gian sử dụng, lỗi nếu có..."
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={2000}
        />

        <View style={styles.field}>
          <FieldLabel label="Tình trạng" required />
          <ChipGroup options={conditionOptions} value={condition} onChange={setCondition} />
          {err('condition') ? <Text style={styles.error}>{err('condition')}</Text> : null}
        </View>

        <View style={styles.field}>
          <FieldLabel label="Hình thức đăng" required />
          <ChipGroup options={typeOptions} value={type} onChange={setType} />
          {err('type') ? <Text style={styles.error}>{err('type')}</Text> : null}
        </View>

        <View style={styles.field}>
          <FieldLabel label="Địa điểm" required />
          <Button
            title={coords ? 'Lấy lại vị trí hiện tại' : 'Dùng vị trí hiện tại'}
            variant="outlined"
            size="small"
            loading={locating}
            onPress={handleUseLocation}
          />
          {coords ? (
            <Text style={styles.hint}>
              <Ionicons name="location" size={13} color={colors.primary} /> Đã lấy vị trí ({coords.lat.toFixed(4)},{' '}
              {coords.lng.toFixed(4)})
            </Text>
          ) : null}
          <TextField
            placeholder="Địa chỉ hiển thị, ví dụ: Cầu Giấy, Hà Nội"
            value={addressText}
            onChangeText={setAddressText}
            maxLength={255}
          />
          {err('location') ? <Text style={styles.error}>{err('location')}</Text> : null}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button title={submitText} onPress={submit} loading={submitting} disabled={uploading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, gap: spacing.lg, paddingBottom: spacing.xxl },
  field: { gap: 8 },
  photos: { flexDirection: 'row', gap: 10 },
  photoWrap: { width: 84, height: 84 },
  photo: { width: 84, height: 84 },
  photoLoading: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: colors.overlay,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhoto: {
    width: 84,
    height: 84,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  addPhotoText: { fontSize: fontSize.label, color: colors.textMuted },
  hint: { fontSize: fontSize.caption, color: colors.textMuted },
  error: { fontSize: fontSize.caption, color: colors.tagDangerText },
  footer: { padding: spacing.screen, paddingTop: spacing.sm, borderTopWidth: 0, borderRadius: radius.card },
});
