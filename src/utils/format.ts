// Hàm định dạng dùng chung
import { API_ORIGIN } from '../api/client';

/** "1,2 km" theo kiểu Việt Nam */
export function formatDistance(km?: number | null): string | null {
  if (km === undefined || km === null || Number.isNaN(km)) return null;
  if (km < 1) return `${Math.max(Math.round(km * 1000), 10)} m`;
  return `${km.toFixed(km < 10 ? 1 : 0).replace('.', ',')} km`;
}

/** Khoảng cách Haversine (km) giữa hai tọa độ, dùng khi màn chi tiết không có distanceKm */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** "10 phút trước", "2 giờ trước", "Hôm qua", "07/12/2026" */
export function formatTimeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 172800) return 'Hôm qua';
  return formatDate(iso);
}

/** dd/MM/yyyy */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** dd/MM/yyyy HH:mm */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${formatDate(iso)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * Ảnh do máy chủ lưu có đường dẫn tương đối (/uploads/abc.jpg):
 * ghép với địa chỉ máy chủ hiện tại để hiển thị. Đường dẫn đầy đủ giữ nguyên.
 */
export function resolveImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^(https?:|file:|content:|data:)/.test(url)) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}
