// API bài đăng (Thành viên 1)
import { api } from './client';
import { Item, ItemInput, Page } from '../types/models';
import { ItemType } from '../types/enums';

export interface ItemQuery {
  q?: string;
  type?: ItemType;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  page?: number;
  limit?: number;
}

export const postApi = {
  /** Trang chủ: bài khả dụng, có lat/lng thì kèm distanceKm và sắp theo khoảng cách */
  listItems: (params: ItemQuery) => api.get<Page<Item>>('/item', { params }),
  listMyItems: (page = 1, limit = 20) => api.get<Page<Item>>('/item/mine', { params: { page, limit } }),
  getItem: (id: string) => api.get<Item>(`/item/${id}`),
  createItem: (body: ItemInput) => api.post<Item>('/item', body),
  updateItem: (id: string, body: Partial<ItemInput>) => api.patch<Item>(`/item/${id}`, body),
  deleteItem: (id: string) => api.delete<{ _id: string }>(`/item/${id}`),
  /** Tải một ảnh, trả về đường dẫn (/uploads/...) để gửi trong photoUrls */
  uploadImage: (file: { uri: string; name: string; type: string }) =>
    api.upload<string>('/file/image/upload', file),
};
