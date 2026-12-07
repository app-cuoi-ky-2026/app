import React from 'react';
import { ScreenHeader, useToast } from '../../../components';
import { RootScreenProps } from '../../../navigation/types';
import { getErrorMessage } from '../../../utils/messages';
import { PostForm } from '../components/PostForm';
import { useCreateItem } from '../hooks/useItems';

/** F1.3 Tạo bài đăng */
export default function CreatePostScreen({ navigation }: RootScreenProps<'CreatePost'>) {
  const toast = useToast();
  const create = useCreateItem();
  return (
    <PostForm
      header={<ScreenHeader title="Đăng đồ" onBack={() => navigation.goBack()} />}
      submitText="Đăng bài"
      submitting={create.isPending}
      onSubmit={(input) =>
        create.mutate(input, {
          onSuccess: (item) => navigation.replace('PostSuccess', { itemId: item._id }),
          onError: (e) => toast.show(getErrorMessage(e)),
        })
      }
    />
  );
}
