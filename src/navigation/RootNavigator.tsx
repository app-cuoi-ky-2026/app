import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingView } from '../components';
import { useAuth } from '../features/account/AuthContext';
import { RootStackParamList } from './types';
import MainTabs from './MainTabs';
// Tài khoản (TV1)
import LoginScreen from '../features/account/screens/LoginScreen';
import RegisterScreen from '../features/account/screens/RegisterScreen';
import ProfileScreen from '../features/account/screens/ProfileScreen';
// Bài đăng (TV1)
import CreatePostScreen from '../features/post/screens/CreatePostScreen';
import PostSuccessScreen from '../features/post/screens/PostSuccessScreen';
import MyPostDetailScreen from '../features/post/screens/MyPostDetailScreen';
import EditPostScreen from '../features/post/screens/EditPostScreen';
import ItemDetailScreen from '../features/post/screens/ItemDetailScreen';
// Tặng đồ (TV2)
import ConfirmRequestScreen from '../features/gift/screens/ConfirmRequestScreen';
import RequestSuccessScreen from '../features/gift/screens/RequestSuccessScreen';
import RequestListScreen from '../features/gift/screens/RequestListScreen';
import RequestDetailScreen from '../features/gift/screens/RequestDetailScreen';
// Trao đổi (TV3)
import PickMyItemScreen from '../features/trade/screens/PickMyItemScreen';
import ConfirmOfferScreen from '../features/trade/screens/ConfirmOfferScreen';
import OfferSuccessScreen from '../features/trade/screens/OfferSuccessScreen';
import OfferListScreen from '../features/trade/screens/OfferListScreen';
import OfferDetailScreen from '../features/trade/screens/OfferDetailScreen';
// Giao dịch (TV4)
import TxnDetailScreen from '../features/txn/screens/TxnDetailScreen';
import CancelResponseScreen from '../features/txn/screens/CancelResponseScreen';
import TxnResultScreen from '../features/txn/screens/TxnResultScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Điều hướng gốc: chưa đăng nhập thì chỉ có Login, Register;
 * đã đăng nhập thì MainTabs và các màn con (không hiện thanh tab).
 */
export default function RootNavigator() {
  const { user, initializing } = useAuth();
  if (initializing) return <LoadingView />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {!user ? (
        <Stack.Group>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Group>
      ) : (
        <Stack.Group>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="CreatePost" component={CreatePostScreen} />
          <Stack.Screen name="PostSuccess" component={PostSuccessScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="MyPostDetail" component={MyPostDetailScreen} />
          <Stack.Screen name="EditPost" component={EditPostScreen} />
          <Stack.Screen name="ItemDetail" component={ItemDetailScreen} />
          <Stack.Screen name="ConfirmRequest" component={ConfirmRequestScreen} />
          <Stack.Screen name="RequestSuccess" component={RequestSuccessScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="RequestList" component={RequestListScreen} />
          <Stack.Screen name="RequestDetail" component={RequestDetailScreen} />
          <Stack.Screen name="PickMyItem" component={PickMyItemScreen} />
          <Stack.Screen name="ConfirmOffer" component={ConfirmOfferScreen} />
          <Stack.Screen name="OfferSuccess" component={OfferSuccessScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="OfferList" component={OfferListScreen} />
          <Stack.Screen name="OfferDetail" component={OfferDetailScreen} />
          <Stack.Screen name="TxnDetail" component={TxnDetailScreen} />
          <Stack.Screen name="CancelResponse" component={CancelResponseScreen} />
          <Stack.Screen name="TxnResult" component={TxnResultScreen} options={{ gestureEnabled: false }} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
