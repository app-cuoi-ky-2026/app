import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components';
import { AuthProvider } from './features/account/AuthContext';
import RootNavigator from './navigation/RootNavigator';
import { colors } from './theme';
import { AppError } from './api/client';

// Cấu hình gọi API: thử lại 1 lần với lỗi mạng/máy chủ, không thử lại lỗi 4xx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: (count, err) => count < 1 && !(err instanceof AppError && err.status >= 400 && err.status < 500),
    },
  },
});

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary, card: colors.surface },
};

/** Gốc ứng dụng: các Provider dùng chung và điều hướng */
export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <NavigationContainer theme={navTheme}>
              <RootNavigator />
            </NavigationContainer>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
