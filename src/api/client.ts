/**
 * axios dùng chung: tự gắn token, bóc { success, data } để hàm gọi API chỉ nhận data,
 * tự làm mới token khi gặp 401, đổi lỗi thành AppError có mã (tài liệu chuẩn chung mục 7).
 * Màn hình không gọi file này trực tiếp: gọi qua các file *Api.ts và hook.
 */
import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { ErrorCode } from '../types/enums';
import { tokenStorage } from './tokenStorage';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api').replace(/\/+$/, '');
/** Địa chỉ máy chủ không có /api, dùng để ghép đường dẫn ảnh /uploads/... */
export const API_ORIGIN = API_URL.replace(/\/api$/, '');

/** Lỗi đã chuẩn hóa: status là mã HTTP (0 nếu mất mạng), code là mã nghiệp vụ */
export class AppError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

// Mã mặc định theo statusCode khi máy chủ không trả mã riêng
const CODE_BY_STATUS: Record<number, ErrorCode> = {
  400: ErrorCode.VALIDATION_FAILED,
  401: ErrorCode.UNAUTHORIZED,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
};

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  const ax = err as AxiosError<any>;
  if (!ax.response) return new AppError(0, ErrorCode.NETWORK, ax.message || 'Network error');
  const status = ax.response.status;
  const body = ax.response.data?.error;
  const serverCode = typeof body?.error === 'string' ? body.error : undefined;
  let code = CODE_BY_STATUS[status] ?? ErrorCode.UNKNOWN;
  if (serverCode && (Object.values(ErrorCode) as string[]).includes(serverCode)) {
    code = serverCode as ErrorCode;
  }
  const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
  return new AppError(status, code, msg || ax.message);
}

export const http = axios.create({ baseURL: API_URL, timeout: 15000 });

// Gắn access token vào mọi yêu cầu
http.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext đăng ký hàm này để đưa người dùng về màn đăng nhập khi phiên hết hạn
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(fn: (() => void) | null) {
  onSessionExpired = fn;
}

// Một lần làm mới dùng chung cho nhiều yêu cầu cùng gặp 401
let refreshing: Promise<string | null> | null = null;

/** Gọi POST /auth/refresh, lưu token mới; trả về access token mới hoặc null nếu thất bại */
export async function refreshAccessToken(): Promise<string | null> {
  const rt = tokenStorage.getRefresh();
  if (!rt) return null;
  if (!refreshing) {
    refreshing = axios
      .post(`${API_URL}/auth/refresh`, { refreshToken: rt }, { timeout: 15000 })
      .then(async (res) => {
        const { access_token, refresh_token } = res.data.data;
        await tokenStorage.save(access_token, refresh_token);
        return access_token as string;
      })
      .catch(() => null)
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh'];

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const isAuthCall = NO_REFRESH.some((p) => original?.url?.startsWith(p));
    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return http(original);
      }
      await tokenStorage.clear();
      onSessionExpired?.();
    }
    return Promise.reject(toAppError(error));
  },
);

/** Các hàm gọi API trả thẳng phần data của phản hồi */
export const api = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return (await http.get(url, config)).data.data as T;
  },
  async post<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return (await http.post(url, body, config)).data.data as T;
  },
  async put<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return (await http.put(url, body, config)).data.data as T;
  },
  async patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return (await http.patch(url, body, config)).data.data as T;
  },
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return (await http.delete(url, config)).data.data as T;
  },

  /**
   * Tải một tệp lên (multipart, trường file); vẫn tự làm mới token khi 401.
   * Dùng XMLHttpRequest của React Native vì chỉ nó gửi được phần { uri, name, type } trong FormData.
   * Không dùng fetch: từ Expo SDK 52+ fetch toàn cục là expo/fetch, không hỗ trợ uri trong FormData
   * (báo "Unsupported FormDataPart implementation"). axios cũng hay lỗi với FormData trên Android.
   */
  async upload<T>(url: string, file: { uri: string; name: string; type: string }): Promise<T> {
    const send = (token: string | null) =>
      new Promise<{ status: number; json: any }>((resolve, reject) => {
        const form = new FormData();
        form.append('file', file as unknown as Blob);
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_URL}${url}`);
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.timeout = 60000;
        xhr.onload = () => {
          let json: any = null;
          try {
            json = JSON.parse(xhr.responseText);
          } catch {
            // máy chủ trả về không phải JSON
          }
          resolve({ status: xhr.status, json });
        };
        xhr.onerror = () => reject(new AppError(0, ErrorCode.NETWORK, 'Network error'));
        xhr.ontimeout = () => reject(new AppError(0, ErrorCode.NETWORK, 'Timeout'));
        xhr.send(form);
      });

    let res = await send(tokenStorage.getAccess());
    if (res.status === 401) {
      const t = await refreshAccessToken();
      if (!t) {
        await tokenStorage.clear();
        onSessionExpired?.();
        throw new AppError(401, ErrorCode.UNAUTHORIZED, 'Unauthorized');
      }
      res = await send(t);
    }
    const { status, json } = res;
    if (status < 200 || status >= 300) {
      const serverCode = json?.error?.error;
      const code =
        serverCode && (Object.values(ErrorCode) as string[]).includes(serverCode)
          ? (serverCode as ErrorCode)
          : (CODE_BY_STATUS[status] ?? ErrorCode.UNKNOWN);
      throw new AppError(status, code, json?.error?.message ?? 'Upload failed');
    }
    return json.data as T;
  },
};
