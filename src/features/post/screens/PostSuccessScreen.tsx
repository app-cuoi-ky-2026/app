import React from 'react';
import { ResultScreen } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';

/** F1.4 Đăng bài thành công */
export default function PostSuccessScreen({ navigation, route }: RootScreenProps<'PostSuccess'>) {
  const { itemId } = route.params;
  return (
    <ResultScreen
      title="Đăng bài thành công"
      description="Bài đăng đã xuất hiện trong danh sách của bạn và danh sách tìm kiếm."
      primary={{ title: 'Xem bài đăng', onPress: () => navigation.replace('MyPostDetail', { itemId }) }}
      secondary={{ title: 'Về trang chủ', onPress: () => navigation.popTo('MainTabs', { screen: 'Home' }) }}
    />
  );
}
