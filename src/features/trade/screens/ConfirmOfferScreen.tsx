import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ErrorView, LoadingView, ScreenHeader, useToast } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { colors, fontSize, spacing } from '../../../theme';
import { getErrorMessage } from '../../../utils/messages';
import { useItem } from '../../post/hooks/useItems';
import { TradePairCards } from '../components/TradePairCards';
import { useCreateOffer } from '../hooks/useOffers';

/** Xác nhận đề xuất trao đổi hai món X và Y trước khi gửi */
export default function ConfirmOfferScreen({ navigation, route }: RootScreenProps<'ConfirmOffer'>) {
  const { itemId, itemYId } = route.params;
  const toast = useToast();
  const itemXQuery = useItem(itemId);
  const itemYQuery = useItem(itemYId);
  const createOffer = useCreateOffer();

  const header = <ScreenHeader title="Xác nhận đề xuất" onBack={() => navigation.goBack()} />;

  if (itemXQuery.isPending || itemYQuery.isPending) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (itemXQuery.isError || !itemXQuery.data || itemYQuery.isError || !itemYQuery.data) {
    const err = itemXQuery.error ?? itemYQuery.error;
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {header}
        <ErrorView
          message={getErrorMessage(err)}
          onRetry={() => {
            void itemXQuery.refetch();
            void itemYQuery.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const itemX = itemXQuery.data;
  const itemY = itemYQuery.data;
  const ownerName = itemX.owner?.fullname ?? 'người đăng';

  const handleSubmit = () => {
    createOffer.mutate(
      { itemXId: itemId, itemYId },
      {
        onSuccess: (offer) => navigation.replace('OfferSuccess', { offerId: offer._id }),
        onError: (err) => toast.show(getErrorMessage(err)),
      },
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <TradePairCards
          left={{ label: 'Bạn nhận (X)', item: itemX }}
          right={{ label: 'Bạn đưa (Y)', item: itemY }}
        />
        <Text style={styles.note}>
          Đề xuất sẽ được gửi đến {ownerName}. Bạn có thể theo dõi trong Yêu cầu, mục Đề xuất.
        </Text>
      </ScrollView>
      <View style={styles.actions}>
        <Button title="Gửi đề xuất" loading={createOffer.isPending} onPress={handleSubmit} />
        <Button
          title="Chọn lại"
          variant="outlined"
          disabled={createOffer.isPending}
          onPress={() => navigation.goBack()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.xl },
  note: { fontSize: fontSize.caption, color: colors.textMuted, lineHeight: 20 },
  actions: { padding: spacing.screen, gap: spacing.sm },
});
