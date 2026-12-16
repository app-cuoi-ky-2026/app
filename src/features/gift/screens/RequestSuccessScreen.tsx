import React from 'react';
import { ResultScreen } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';

/** F2.3 Gửi yêu cầu nhận đồ thành công */
export default function RequestSuccessScreen({ navigation }: RootScreenProps<'RequestSuccess'>) {
  return (
    <ResultScreen
      title="Đã gửi yêu cầu"
      description="Yêu cầu đang chờ người đăng xử lý. Bạn có thể rút yêu cầu khi chưa được chấp nhận."
      primary={{
        title: 'Xem yêu cầu của tôi',
        onPress: () => navigation.popTo('MainTabs', { screen: 'Requests', params: { tab: 'requests' } }),
      }}
      secondary={{
        title: 'Về trang chủ',
        onPress: () => navigation.popTo('MainTabs', { screen: 'Home' }),
      }}
    />
  );
}
