import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Button, Card, ConfirmDialog, ScreenHeader } from '../../../components';
import { colors, fontSize, radius, spacing } from '../../../theme';
import { RootScreenProps } from '../../../navigation/types';
import { accountApi } from '../../../api/accountApi';
import { postApi } from '../../../api/postApi';
import { formatDate } from '../../../utils/format';
import { useAuth } from '../AuthContext';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value?: string | null }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <View style={styles.rowTexts}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value || 'Chưa có'}</Text>
      </View>
    </View>
  );
}

/** Tài khoản của tôi: thông tin người dùng đang đăng nhập và nút đăng xuất (mở từ ảnh đại diện ở Trang chủ) */
export default function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const { user: sessionUser, logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Lấy lại thông tin mới nhất; khi đang tải thì dùng thông tin lưu lúc đăng nhập
  const me = useQuery({ queryKey: ['me'], queryFn: accountApi.getMe });
  const myPosts = useQuery({ queryKey: ['item', 'mine', 'count'], queryFn: () => postApi.listMyItems(1, 1) });
  const user = me.data ?? sessionUser;

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout(); // RootNavigator tự chuyển về màn Đăng nhập
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Tài khoản" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={me.isRefetching}
            onRefresh={() => {
              void me.refetch();
              void myPosts.refetch();
            }}
            colors={[colors.primary]}
          />
        }
      >
        <View style={styles.top}>
          <Avatar name={user?.fullname} url={user?.avatar} size={80} />
          <Text style={styles.name}>{user?.fullname}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <Card style={styles.card}>
          <InfoRow icon="person-outline" label="Họ tên" value={user?.fullname} />
          <View style={styles.divider} />
          <InfoRow icon="mail-outline" label="Email" value={user?.email} />
          <View style={styles.divider} />
          <InfoRow icon="call-outline" label="Số điện thoại" value={user?.phone} />
          <View style={styles.divider} />
          <InfoRow
            icon="calendar-outline"
            label="Ngày tham gia"
            value={user?.createdAt ? formatDate(user.createdAt) : undefined}
          />
        </Card>

        <Card style={styles.card}>
          <InfoRow
            icon="albums-outline"
            label="Số bài đã đăng"
            value={myPosts.data ? String(myPosts.data.total) : '...'}
          />
        </Card>

        <Text style={styles.note}>Số điện thoại chỉ hiện cho người kia sau khi giao dịch được chấp nhận.</Text>

        <Button title="Đăng xuất" variant="outlined" onPress={() => setConfirming(true)} />
      </ScrollView>

      <ConfirmDialog
        visible={confirming}
        title="Đăng xuất?"
        message="Bạn sẽ cần đăng nhập lại để dùng ứng dụng."
        confirmText="Đăng xuất"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirming(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, gap: spacing.lg },
  top: { alignItems: 'center', gap: 6, paddingVertical: spacing.md },
  name: { fontSize: fontSize.largeTitle, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
  email: { fontSize: fontSize.caption, color: colors.textMuted },
  card: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs, borderRadius: radius.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rowTexts: { flex: 1 },
  rowLabel: { fontSize: fontSize.label, color: colors.textMuted },
  rowValue: { fontSize: fontSize.body, color: colors.text, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border },
  note: { fontSize: fontSize.caption, color: colors.textMuted, textAlign: 'center' },
});
