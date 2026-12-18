// Lưu access token và refresh token: expo-secure-store trên điện thoại, localStorage trên web (SecureStore không chạy trên web)
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

const isWeb = Platform.OS === 'web';
const store = {
  get: async (k: string) => (isWeb ? localStorage.getItem(k) : SecureStore.getItemAsync(k)),
  set: async (k: string, v: string) => (isWeb ? localStorage.setItem(k, v) : SecureStore.setItemAsync(k, v)),
  del: async (k: string) => (isWeb ? localStorage.removeItem(k) : SecureStore.deleteItemAsync(k)),
};

// Giữ bản trong bộ nhớ để không phải đọc kho lưu mỗi lần gọi API
let accessToken: string | null = null;
let refreshToken: string | null = null;

export const tokenStorage = {
  async load() {
    accessToken = await store.get(ACCESS_KEY);
    refreshToken = await store.get(REFRESH_KEY);
    return { accessToken, refreshToken };
  },
  getAccess: () => accessToken,
  getRefresh: () => refreshToken,
  async save(access: string, refresh: string) {
    accessToken = access;
    refreshToken = refresh;
    await store.set(ACCESS_KEY, access);
    await store.set(REFRESH_KEY, refresh);
  },
  async clear() {
    accessToken = null;
    refreshToken = null;
    await store.del(ACCESS_KEY);
    await store.del(REFRESH_KEY);
  },
};
