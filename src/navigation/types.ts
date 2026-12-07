// Tham số truyền giữa các màn (tài liệu chuẩn chung mục 6.3). Màn chi tiết chỉ nhận id rồi tự gọi API.
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

/** 5 tab của MainTabs */
export type MainTabParamList = {
  Home: undefined;
  MyPosts: undefined;
  Requests: { tab?: 'requests' | 'offers' } | undefined;
  Transactions: undefined;
  Notifications: undefined;
};

/** Stack gốc: nhóm đăng nhập và các màn con nằm trên MainTabs (không hiện thanh tab) */
export type RootStackParamList = {
  // Đăng nhập (TV1)
  Login: undefined;
  Register: undefined;
  Profile: undefined; // Tài khoản của tôi (TV1)
  // Khung chính
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  // Bài đăng (TV1)
  CreatePost: undefined;
  PostSuccess: { itemId: string };
  MyPostDetail: { itemId: string };
  EditPost: { itemId: string };
  ItemDetail: { itemId: string };
  // Tặng đồ (TV2)
  ConfirmRequest: { itemId: string };
  RequestSuccess: { requestId: string };
  RequestList: { itemId: string };
  RequestDetail: { requestId: string };
  // Trao đổi (TV3)
  PickMyItem: { itemId: string };
  ConfirmOffer: { itemId: string; itemYId: string };
  OfferSuccess: { offerId: string };
  OfferList: { itemId: string };
  OfferDetail: { offerId: string };
  // Giao dịch (TV4)
  TxnDetail: { txnId: string };
  CancelResponse: { txnId: string };
  TxnResult: { txnId: string; result: 'COMPLETED' | 'CANCELLED' };
};

/** Props của một màn trong stack, ví dụ RootScreenProps<'ItemDetail'> */
export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

/** Props của một màn tab (điều hướng được cả sang màn trong stack gốc) */
export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    // Cho useNavigation() biết kiểu của stack gốc
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
