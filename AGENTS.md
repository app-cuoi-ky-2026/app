# AGENTS.md – app

Hướng dẫn cho người và công cụ AI (Copilot, Claude Code, Cursor, Codex...) khi làm việc trong kho này.
**Đọc [docs/chuan-chung.md](docs/chuan-chung.md) trước khi viết code**: đó là hợp đồng chung giữa 4 module (màn hình, tham số, API, mã lỗi, giao diện).
Chức năng từng thư mục/file và ai phụ trách: [README.md](README.md) mục *Bản đồ thư mục*. Cài đặt và chạy: [docs/huong-dan-chay.md](docs/huong-dan-chay.md).

## Dự án

Ứng dụng di động **tặng và trao đổi đồ cũ** với người ở gần (bài tập lớn, nhóm 4 người). Backend NestJS ở kho `app-cuoi-ky-2026/backend`.
Stack: **Expo SDK 58** (React Native 0.88, React 19), TypeScript strict, **React Navigation 7** (native-stack + bottom-tabs, *không dùng Expo Router*),
TanStack Query 5, axios, expo-secure-store, expo-image-picker, expo-image-manipulator, expo-location.

## Lệnh

```bash
cp .env.example .env     # EXPO_PUBLIC_API_URL=http://<IP-máy-chạy-backend>:3000/api
npm install
npx expo start -c        # quét QR bằng Expo Go
npm run typecheck        # chạy trước mỗi commit
npx expo install <gói>   # thêm thư viện: luôn dùng lệnh này để lấy bản hợp với SDK 58
```

Expo SDK đổi API theo từng bản: trước khi dùng một API của Expo, xem tài liệu đúng bản tại https://docs.expo.dev/versions/v58.0.0/ (không dựa vào trí nhớ).
Chỉ dùng thư viện có sẵn trong Expo Go (không thêm thư viện native cần development build).

## Cấu trúc và người phụ trách

Xem bảng *Bản đồ thư mục* trong [README.md](README.md) (cập nhật bảng đó khi thêm thư mục hoặc file dùng chung).

Mỗi màn F2–F4 **đã có file trống đúng tên** và đã đăng ký trong `RootNavigator`/`MainTabs`: thay nội dung file, giữ nguyên tên và `export default`.
**Chỉ sửa trong `src/features/<module-của-mình>` và `src/api/<module>Api.ts`.** Cần đổi phần dùng chung (theme, components, navigation, types, utils) thì báo Thành viên 1 và sửa `docs/chuan-chung.md` trước.

## Quy ước bắt buộc

**Màn hình**
- Tên `XxxScreen.tsx`, `export default function XxxScreen(props: RootScreenProps<'Xxx'>)` (màn tab: `TabScreenProps<'Tab'>`), kiểu ở `navigation/types.ts`.
- Màn chi tiết chỉ nhận id qua tham số rồi tự gọi API; không truyền cả đối tượng.
- Hộp thoại xác nhận là `ConfirmDialog` (Modal) trong màn, không tạo màn riêng. Màn thành công dùng `ResultScreen`.
- Bố cục: `SafeAreaView` (nền `colors.background`) + `ScreenHeader` (có `onBack` với màn con) + nội dung lề `spacing.screen` (16).

**Giao diện**
- Không ghi cứng mã màu, cỡ chữ, bo góc: lấy từ `theme` (`colors`, `spacing`, `radius`, `fontSize`, `touch`).
- Dùng component có sẵn trong `components/` trước khi tự viết. Nhãn trạng thái: `<StatusTag {...requestStatusTag(s)} />` (hàm trong `utils/tags.ts`).
- Chữ hiển thị tiếng Việt; nhãn enum lấy từ `utils/messages.ts`, không tự viết lại.
- Tải ảnh/tệp lên: dùng `api.upload()` (XMLHttpRequest). **Không** dùng `fetch` với FormData: từ Expo SDK 52+ `fetch` là expo/fetch, không gửi được phần `{ uri, name, type }`.
- Ảnh từ máy chủ là đường dẫn tương đối `/uploads/...`: hiển thị bằng `PhotoPlaceholder uri={url}` hoặc `resolveImageUrl(url)`.

**Gọi API và dữ liệu**
- Màn hình **không** gọi axios/`api` trực tiếp: `src/api/<module>Api.ts` (dùng `api.get/post/patch/delete<T>()`, trả thẳng `data`) → hook TanStack Query trong `features/<module>/hooks` → màn hình.
- Kiểu dữ liệu lấy từ `types/models.ts` và `types/enums.ts`; thiếu thì thêm vào đó (báo TV1).
- Danh sách phân trang: `Page<T>` `{ page, limit, total, result }`, dùng `useInfiniteQuery` như `features/post/hooks/useItems.ts`.
- Sau thao tác làm đổi trạng thái món đồ (chấp nhận yêu cầu/đề xuất, hủy/hoàn thành giao dịch) gọi `invalidateItems(queryClient)`.
- Người đang đăng nhập: `const { user } = useAuth()` → `user._id`.

**Lỗi và trạng thái chờ**
- Mọi lỗi API là `AppError { status, code }`. Hiện bằng `useToast().show(getErrorMessage(err))`; không hiện `message` của máy chủ.
- Nút gửi dữ liệu truyền `loading={mutation.isPending}` để khóa nút, tránh bấm hai lần.
- Màn tải dữ liệu dùng `LoadingView` / `ErrorView` (có Thử lại) / `EmptyView`.

**Code**: TypeScript strict, không dùng `any` nếu tránh được. Mỗi component/hàm quan trọng có **một dòng chú thích tiếng Việt** nêu mục đích.

## Git

- Nhánh: `main` (luôn chạy được) ← `dev` (tích hợp) ← `feature/<module>/<mô-tả>`. Không commit thẳng vào `main`/`dev`; gộp qua Pull Request có ít nhất một người xem.
- Thông điệp commit: `[module] Động từ + nội dung`, ví dụ `[trade] Thêm màn chọn món của tôi`.
- Không commit `.env`, `node_modules/`, `.expo/`.

## Trước khi mở Pull Request

- [ ] `npm run typecheck` không lỗi
- [ ] Đã chạy trên điện thoại thật bằng Expo Go, thử với 2 tài khoản nếu là luồng giữa hai người
- [ ] Không ghi cứng màu/cỡ chữ; lỗi hiện bằng Toast tiếng Việt; nút gửi có trạng thái loading
- [ ] Nếu đổi phần dùng chung: đã báo TV1 và sửa `docs/chuan-chung.md` (và bản giống hệt ở kho backend)
