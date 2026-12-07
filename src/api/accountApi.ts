// API tài khoản (Thành viên 1): đăng ký, đăng nhập, đăng xuất, thông tin của tôi
import { api } from './client';
import { LoginResponse, User } from '../types/models';

export interface RegisterInput {
  fullname: string;
  email: string;
  phone: string;
  password: string;
}

export const accountApi = {
  register: (body: RegisterInput) => api.post<User>('/auth/register', body),
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login?provider=email', { email, password }),
  logout: (refreshToken: string) => api.post<unknown>('/auth/logout', { refreshToken }),
  getMe: () => api.get<User>('/user/me'),
  updateMe: (body: Partial<Pick<User, 'fullname' | 'phone' | 'avatar'>>) => api.put<User>('/user/me', body),
};
