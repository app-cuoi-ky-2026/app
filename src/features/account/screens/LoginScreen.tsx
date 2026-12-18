import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextField, useToast } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { RootScreenProps } from '../../../navigation/types';
import { ErrorCode } from '../../../types/enums';
import { getErrorMessage } from '../../../utils/messages';
import { useAuth } from '../AuthContext';

/** F1.2 Đăng nhập bằng email và mật khẩu */
export default function LoginScreen({ navigation }: RootScreenProps<'Login'>) {
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      toast.show('Vui lòng nhập email và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      toast.show(
        getErrorMessage(e, {
          [ErrorCode.UNAUTHORIZED]: 'Email hoặc mật khẩu không đúng.',
          [ErrorCode.NOT_FOUND]: 'Email hoặc mật khẩu không đúng.',
          [ErrorCode.VALIDATION_FAILED]: 'Email không hợp lệ hoặc mật khẩu dưới 8 ký tự.',
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.head}>
            <Image source={require('../../../../assets/logo.png')} style={styles.logo} />
            <Text style={styles.title}>Đăng nhập</Text>
            <Text style={styles.subtitle}>Đăng nhập để đăng đồ và gửi yêu cầu nhận đồ.</Text>
          </View>
          <TextField
            label="Email"
            placeholder="ten@email.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextField
            label="Mật khẩu"
            placeholder="Nhập mật khẩu"
            secureTextEntry
            autoComplete="password"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
          />
          <View style={styles.actions}>
            <Button title="Đăng nhập" onPress={submit} loading={loading} />
            <Button title="Tạo tài khoản mới" variant="outlined" onPress={() => navigation.navigate('Register')} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg },
  head: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  logo: { width: 96, height: 96, borderRadius: 48 },
  title: { fontSize: fontSize.largeTitle + 4, fontWeight: '700', color: colors.text, marginTop: spacing.md },
  subtitle: { fontSize: fontSize.caption, color: colors.textMuted, textAlign: 'center' },
  actions: { gap: 10, marginTop: spacing.sm },
});