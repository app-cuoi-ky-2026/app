import React from 'react';
import { ResultScreen } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';

/** F4.7 Giao dịch hoàn thành và F4.8 Giao dịch đã hủy (cùng một màn, đổi theo tham số result) */
export default function TxnResultScreen({ navigation, route }: RootScreenProps<'TxnResult'>) {
  const done = route.params.result === 'COMPLETED';
  return (
    <ResultScreen
      variant={done ? 'success' : 'danger'}
      title={done ? 'Giao dịch hoàn thành' : 'Giao dịch đã hủy'}
      description={
        done
          ? 'Cảm ơn bạn. Bài đăng liên quan đã được gỡ khỏi danh sách đang hiển thị.'
          : 'Các món đồ liên quan đã được mở khóa và hiển thị lại để nhận yêu cầu hoặc đề xuất mới.'
      }
      primary={{ title: 'Về trang chủ', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) }}
      secondary={{ title: 'Xem danh sách giao dịch', onPress: () => navigation.navigate('MainTabs', { screen: 'Transactions' }) }}
    />
  );
}
