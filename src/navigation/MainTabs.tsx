import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize } from '../theme';
import { MainTabParamList } from './types';
import HomeScreen from '../features/post/screens/HomeScreen';
import MyPostsScreen from '../features/post/screens/MyPostsScreen';
import MyRequestsScreen from '../features/gift/screens/MyRequestsScreen';
import TransactionsScreen from '../features/txn/screens/TransactionsScreen';
import NotificationsScreen from '../features/gift/screens/NotificationsScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const ICONS: Record<keyof MainTabParamList, [IconName, IconName]> = {
  Home: ['home', 'home-outline'],
  MyPosts: ['albums', 'albums-outline'],
  Requests: ['hand-left', 'hand-left-outline'],
  Transactions: ['swap-horizontal', 'swap-horizontal-outline'],
  Notifications: ['notifications', 'notifications-outline'],
};

/**
 * 5 tab chính (tài liệu chuẩn chung mục 6.2).
 * Số thông báo chưa đọc: Thành viên 2 thêm tabBarBadge cho tab Notifications.
 */
export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: fontSize.tab },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size - 2} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Trang chủ' }} />
      <Tab.Screen name="MyPosts" component={MyPostsScreen} options={{ title: 'Bài đăng' }} />
      <Tab.Screen name="Requests" component={MyRequestsScreen} options={{ title: 'Yêu cầu' }} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} options={{ title: 'Giao dịch' }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Thông báo' }} />
    </Tab.Navigator>
  );
}
