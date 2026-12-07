// Lấy vị trí hiện tại bằng expo-location (dùng chung cho trang chủ, chi tiết, tạo bài)
import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

export type Coords = { lat: number; lng: number };

// Nhớ vị trí trong phiên để các màn khác dùng lại ngay, không phải chờ GPS
let cached: Coords | null = null;

/** Xin quyền và lấy tọa độ; trả null nếu người dùng từ chối hoặc lỗi */
export async function getCurrentCoords(): Promise<Coords | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') return null;
  try {
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    cached = { lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch {
    const last = await Location.getLastKnownPositionAsync();
    if (last) cached = { lat: last.coords.latitude, lng: last.coords.longitude };
  }
  return cached;
}

/** Đổi tọa độ thành địa chỉ chữ ngắn gọn (phường, quận, tỉnh) */
export async function reverseGeocode({ lat, lng }: Coords): Promise<string | null> {
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (!a) return null;
    const parts = [a.street, a.district ?? a.subregion, a.city ?? a.region].filter(
      (p, i, arr): p is string => !!p && arr.indexOf(p) === i,
    );
    return parts.join(', ') || a.formattedAddress || null;
  } catch {
    return null;
  }
}

/** Hook: vị trí người dùng cho trang chủ / chi tiết. denied = true nếu không có quyền */
export function useCurrentLocation() {
  const [coords, setCoords] = useState<Coords | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [denied, setDenied] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const c = await getCurrentCoords();
    setCoords(c);
    setDenied(!c);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!cached) refresh();
  }, [refresh]);

  return { coords, loading, denied, refresh };
}
