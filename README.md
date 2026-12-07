# App – Ứng dụng tặng và trao đổi đồ cũ

React Native (Expo SDK 58) + TypeScript, React Navigation, TanStack Query, axios.
Quy ước chi tiết: tài liệu chuẩn chung v3 của nhóm.

## Chạy trên điện thoại thật

1. Chạy backend trước (xem README của kho `backend`): `docker compose up -d postgres redis`, `npm run seed`, `npm run start:dev`.
2. Tìm IP của máy chạy backend trong mạng Wi-Fi (Windows: `ipconfig`, macOS: `ipconfig getifaddr en0`).
3. Trong thư mục app:

```bash
cp .env.example .env        # sửa EXPO_PUBLIC_API_URL=http://<IP máy>:3000/api
npm install
npx expo start              # quét mã QR bằng Expo Go (điện thoại cùng Wi-Fi với máy)
```

- Đổi `.env` thì chạy lại `npx expo start -c` để xóa cache.
- Thử trên điện thoại: mở `http://<IP máy>:3000/api/health` bằng trình duyệt điện thoại, phải thấy `success: true`. Không được thì kiểm tra tường lửa (Windows cần cho phép Node.js trên mạng Private).
- Tài khoản mẫu (mật khẩu `12345678`): `minh@test.com`, `lan@test.com`, `dung@test.com`.
- Kiểm tra kiểu: `npm run typecheck`.

### Build file APK để nộp

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview   # tải file .apk khi build xong
```

`EXPO_PUBLIC_API_URL` được gắn lúc build, nên đặt đúng IP máy trình bày (hoặc địa chỉ ngrok) trước khi build.
App cho phép gọi `http://` (cleartext) qua `expo-build-properties`.

## Cấu trúc

```
src/
  App.tsx                 Provider dùng chung (Query, Toast, Auth) + NavigationContainer
  api/                    client.ts (axios: gắn token, bóc data, tự làm mới token khi 401, AppError)
                          tokenStorage.ts, accountApi.ts, postApi.ts  (mỗi module thêm một file *Api.ts)
  theme/                  colors.ts, spacing.ts (màu, lề, bo góc, cỡ chữ theo mock UI)
  components/             Button, Chip/ChipGroup/Segmented, Card, ItemCard, StatusTag, ConfirmDialog,
                          ResultScreen, PhotoPlaceholder, TextField, ScreenHeader, Toast, StateViews,
                          PlaceholderScreen
  navigation/             RootNavigator.tsx, MainTabs.tsx, types.ts (tham số các màn)
  types/                  enums.ts, models.ts (khớp backend)
  utils/                  messages.ts (nhãn tiếng Việt, getErrorMessage), format.ts, tags.ts
  features/
    account/              AuthContext (useAuth), LoginScreen, RegisterScreen           – TV1
    post/                 Home, CreatePost, PostSuccess, MyPosts, MyPostDetail,
                          EditPost, ItemDetail (khung F2.1/F3.1)                        – TV1
    gift/                 màn trống F2.x                                                – TV2
    trade/                màn trống F3.x                                                – TV3
    txn/                  màn trống F4.x                                                – TV4
```

## Hướng dẫn cho các thành viên

- **Màn của bạn đã có sẵn file trống đúng tên** trong `features/<module>/screens`, đã đăng ký trong `RootNavigator`/`MainTabs`. Thay nội dung file, giữ tên `export default`.
- Tham số màn: xem `navigation/types.ts`. Lấy props bằng `RootScreenProps<'TênMàn'>` (màn stack) hoặc `TabScreenProps<'TênTab'>` (màn tab).
- Gọi API: viết `src/api/<module>Api.ts` dùng `api.get/post/...` (trả thẳng `data`), rồi viết hook trong `features/<module>/hooks` bằng TanStack Query. Màn hình chỉ gọi hook.
- Lỗi: `toast.show(getErrorMessage(err))` (`useToast()` từ `components`). Mã lỗi 409 đã có câu sẵn trong `utils/messages.ts`.
- Người đang đăng nhập: `const { user } = useAuth()` (`user._id`).
- Sau khi chấp nhận yêu cầu/đề xuất hoặc giao dịch đổi trạng thái món đồ, gọi `invalidateItems(queryClient)` (từ `features/post/hooks/useItems`) để trang chủ và "Bài đăng của tôi" cập nhật.
- Ảnh từ máy chủ là đường dẫn tương đối `/uploads/...`: hiển thị bằng `PhotoPlaceholder uri={url}` hoặc `resolveImageUrl(url)`.
- Màu và kích thước lấy từ `theme`, không ghi cứng mã màu trong màn hình. Nhãn trạng thái dùng `StatusTag` + hàm trong `utils/tags.ts`.
- `ItemDetailScreen` đã có nút "Gửi yêu cầu nhận đồ" → `ConfirmRequest` (TV2) và "Đề xuất trao đổi" → `PickMyItem` (TV3).
- `MyPostDetailScreen` có nút "Xem n yêu cầu" → `RequestList` (TV2) và "Xem n đề xuất" → `OfferList` (TV3) khi bài có yêu cầu/đề xuất đang chờ.
