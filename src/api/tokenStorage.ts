// Lưu access token và refresh token an toàn bằng expo-secure-store
import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

// Giữ bản trong bộ nhớ để không phải đọc SecureStore mỗi lần gọi API
let accessToken: string | null = null;
let refreshToken: string | null = null;

export const tokenStorage = {
  async load() {
    accessToken = await SecureStore.getItemAsync(ACCESS_KEY);
    refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
    return { accessToken, refreshToken };
  },
  getAccess: () => accessToken,
  getRefresh: () => refreshToken,
  async save(access: string, refresh: string) {
    accessToken = access;
    refreshToken = refresh;
    await SecureStore.setItemAsync(ACCESS_KEY, access);
    await SecureStore.setItemAsync(REFRESH_KEY, refresh);
  },
  async clear() {
    accessToken = null;
    refreshToken = null;
    await SecureStore.deleteItemAsync(ACCESS_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  },
};
