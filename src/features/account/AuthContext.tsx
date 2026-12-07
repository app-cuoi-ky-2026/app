import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { accountApi, RegisterInput } from '../../api/accountApi';
import { setSessionExpiredHandler } from '../../api/client';
import { tokenStorage } from '../../api/tokenStorage';
import { User } from '../../types/models';

type AuthState = {
  /** Người dùng đang đăng nhập, null nếu chưa đăng nhập */
  user: User | null;
  /** Đang đọc token đã lưu khi mở app */
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

/** Giữ phiên đăng nhập: đọc token khi mở app, đăng nhập, đăng ký, đăng xuất */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Mở app: có token thì lấy thông tin người dùng (client tự làm mới token nếu hết hạn)
  useEffect(() => {
    (async () => {
      try {
        const { accessToken, refreshToken } = await tokenStorage.load();
        if (accessToken || refreshToken) setUser(await accountApi.getMe());
      } catch {
        await tokenStorage.clear();
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  // Token làm mới thất bại thì quay về màn đăng nhập
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      queryClient.clear();
    });
    return () => setSessionExpiredHandler(null);
  }, [queryClient]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await accountApi.login(email.trim().toLowerCase(), password);
    await tokenStorage.save(res.access_token, res.refresh_token);
    setUser(await accountApi.getMe());
  }, []);

  const register = useCallback(
    async (input: RegisterInput) => {
      await accountApi.register({ ...input, email: input.email.trim().toLowerCase() });
      await login(input.email, input.password);
    },
    [login],
  );

  const logout = useCallback(async () => {
    const rt = tokenStorage.getRefresh();
    if (rt) accountApi.logout(rt).catch(() => {});
    await tokenStorage.clear();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const value = useMemo(
    () => ({ user, initializing, login, register, logout }),
    [user, initializing, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Lấy phiên hiện tại; user?._id là id người đang đăng nhập */
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong AuthProvider');
  return ctx;
}
