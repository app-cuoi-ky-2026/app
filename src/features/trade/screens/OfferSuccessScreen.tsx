import React from 'react';
import { ResultScreen } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';

/** F3.4 Gửi đề xuất trao đổi thành công */
export default function OfferSuccessScreen({ navigation }: RootScreenProps<'OfferSuccess'>) {
  return (
    <ResultScreen
      title="Đã gửi đề xuất"
      description="Đề xuất đã được gửi đến người đăng. Bạn có thể theo dõi trạng thái trong Đề xuất của tôi."
      primary={{
        title: 'Xem đề xuất của tôi',
        onPress: () =>
          navigation.popTo('MainTabs', { screen: 'Requests', params: { tab: 'offers' } }),
      }}
      secondary={{
        title: 'Về trang chủ',
        onPress: () => navigation.popTo('MainTabs', { screen: 'Home' }),
      }}
    />
  );
}
