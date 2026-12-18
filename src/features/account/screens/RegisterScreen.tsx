import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ScreenHeader, TextField, useToast } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';
import { RootScreenProps } from '../../../navigation/types';
import { getErrorMessage } from '../../../utils/messages';
import { useAuth } from '../AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^0\d{9,10}$/;

/** F1.2 Đăng ký: họ tên, email, số điện thoại (hiện cho đối phương khi giao dịch), mật khẩu */
export default function RegisterScreen({ navigation }: RootScreenProps<'Register'>) {
  const { register } = useAuth();
  const toast = useToast();
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [loading, setLoading] = useState(false);

  const errors = {
    fullname: fullname.trim().length < 2 ? 'Nhập họ tên (ít nhất 2 ký tự)' : null,
    email: !EMAIL_RE.test(email.trim()) ? 'Email không hợp lệ' : null,
    phone: !PHONE_RE.test(phone.trim()) ? 'Số điện thoại gồm 10-11 chữ số, bắt đầu bằng 0' : null,
    password: password.length < 8 ? 'Mật khẩu ít nhất 8 ký tự' : null,
    confirm: confirm !== password ? 'Mật khẩu nhập lại không khớp' : null,
  };
  const err = (k: keyof typeof errors) => (showErrors ? errors[k] : null);

  const submit = async () => {
    if (Object.values(errors).some(Boolean)) {
      setShowErrors(true);
      return;
    }
    setLoading(true);
    try {
      await register({ fullname: fullname.trim(), email: email.trim(), phone: phone.trim(), password });
    } catch (e) {
      toast.show(getErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenHeader title="Tạo tài khoản" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField label="Họ tên" required placeholder="Nguyễn Văn A" value={fullname} onChangeText={setFullname} error={err('fullname')} />
          <TextField
            label="Email"
            required
            placeholder="ten@email.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            error={err('email')}
          />
          <TextField
            label="Số điện thoại"
            required
            placeholder="0912345678"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            error={err('phone')}
          />
          <Text style={styles.note}>Số điện thoại chỉ hiện cho người giao dịch với bạn sau khi giao dịch được chấp nhận.</Text>
          <TextField label="Mật khẩu" required placeholder="Ít nhất 8 ký tự" secureTextEntry value={password} onChangeText={setPassword} error={err('password')} />
          <TextField label="Nhập lại mật khẩu" required secureTextEntry value={confirm} onChangeText={setConfirm} error={err('confirm')} />
          <View style={styles.actions}>
            <Button title="Đăng ký" onPress={submit} loading={loading} />
            <Button title="Đã có tài khoản? Đăng nhập" variant="outlined" onPress={() => navigation.goBack()} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.screen, gap: spacing.md, paddingBottom: spacing.xxl },
  note: { fontSize: fontSize.caption, color: colors.textMuted, marginTop: -4 },
  actions: { gap: 10, marginTop: spacing.sm },
});