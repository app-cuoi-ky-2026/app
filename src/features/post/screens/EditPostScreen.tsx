import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorView, LoadingView, ScreenHeader, useToast } from '../../../components';
import { colors } from '../../../theme';
import { RootScreenProps } from '../../../navigation/types';
import { getErrorMessage } from '../../../utils/messages';
import { PostForm } from '../components/PostForm';
import { useItem, useUpdateItem } from '../hooks/useItems';

/** F1.7 Chỉnh sửa bài đăng */
export default function EditPostScreen({ navigation, route }: RootScreenProps<'EditPost'>) {
  const { itemId } = route.params;
  const toast = useToast();
  const { data: item, isPending, error, refetch } = useItem(itemId);
  const update = useUpdateItem(itemId);
  const header = <ScreenHeader title="Chỉnh sửa bài đăng" onBack={() => navigation.goBack()} />;

  if (isPending || error || !item) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        {header}
        {isPending ? <LoadingView /> : <ErrorView message={getErrorMessage(error)} onRetry={() => refetch()} />}
      </SafeAreaView>
    );
  }

  return (
    <PostForm
      header={header}
      initial={item}
      submitText="Lưu thay đổi"
      submitting={update.isPending}
      onSubmit={(input) =>
        update.mutate(input, {
          onSuccess: () => {
            toast.show('Đã lưu thay đổi.', 'info');
            navigation.goBack();
          },
          onError: (e) => toast.show(getErrorMessage(e)),
        })
      }
    />
  );
}
