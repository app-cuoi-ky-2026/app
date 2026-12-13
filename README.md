# Trao đổi đồ cũ – App

Ứng dụng di động giúp người dùng **tặng** hoặc **trao đổi** đồ cũ với người ở gần.
Bài tập lớn cuối kỳ môn Lập trình di động – nhóm 4 thành viên. Máy chủ: [app-cuoi-ky-2026/backend](https://github.com/app-cuoi-ky-2026/backend).

**Công nghệ:** Expo SDK 58 · React Native 0.88 · TypeScript · React Navigation 7 · TanStack Query 5 · axios

## Đọc file nào?

Kho chỉ có 3 tài liệu, đọc theo thứ tự:

| File | Dành cho | Nội dung |
|---|---|---|
| **README.md** (file này) | Mọi người, đọc đầu tiên | Giới thiệu, chạy nhanh, ai làm module nào, **bản đồ thư mục: file nào làm gì** |
| [docs/huong-dan-chay.md](docs/huong-dan-chay.md) | Khi cài đặt lần đầu hoặc gặp lỗi | Từng bước chạy backend + app trên điện thoại thật (Windows/WSL), sửa lỗi thường gặp |
| [docs/chuan-chung.md](docs/chuan-chung.md) | Khi viết code | Quy ước chung của nhóm: dữ liệu, API, mã lỗi, màn hình, giao diện, Git. **Bản chính**, thay cho file docx |
| [AGENTS.md](AGENTS.md) | Công cụ AI (Copilot, Claude Code, Cursor...) và người code | Quy tắc code ngắn gọn của kho. AI tự đọc file này |

`.github/pull_request_template.md` là mẫu GitHub tự điền khi mở Pull Request, không cần đọc.
`docs/chuan-chung.md` có bản giống hệt ở kho backend: sửa bên nào thì chép sang bên kia.

## Chạy nhanh

Cần backend đang chạy và điện thoại cùng Wi-Fi với máy tính (chi tiết và sửa lỗi: [docs/huong-dan-chay.md](docs/huong-dan-chay.md)).

```bash
cp .env.example .env     # sửa 2 dòng IP thành IP Wi-Fi của máy chạy backend
npm install
npx expo start -c        # quét mã QR bằng Expo Go
npm run typecheck        # kiểm tra kiểu trước khi commit
```

Tài khoản mẫu (mật khẩu `12345678`): `minh@test.com`, `lan@test.com`, `dung@test.com`.

## Module và người phụ trách

| Module | Màn hình | Thư mục | Phụ trách |
|---|---|---|---|
| Tài khoản và Bài đăng | F1.1 – F1.8, khung Chi tiết bài đăng; phần dùng chung | `src/features/account`, `src/features/post` + các thư mục dùng chung | Thành viên 1 – Lê Minh Long |
| Tặng đồ | F2.1 – F2.8, Thông báo | `src/features/gift` | Thành viên 2 – Lê Đức Mạnh |
| Trao đổi | F3.1 – F3.8 | `src/features/trade` | Thành viên 3 – Phạm Minh Đức |
| Giao dịch | F4.1 – F4.8 | `src/features/txn` | Thành viên 4 – Nguyễn Tùng Dương |

Mỗi người chỉ sửa trong thư mục module của mình. Cần đổi phần dùng chung thì báo Thành viên 1.

## Bản đồ thư mục

### Gốc kho

| File | Chức năng |
|---|---|
| `index.ts` | Điểm khởi động, gọi `src/App.tsx` |
| `app.json` | Cấu hình Expo: tên app, icon, quyền ảnh/vị trí, cho phép gọi `http://` |
| `eas.json` | Cấu hình build file APK bằng EAS |
| `.env.example` | Mẫu `.env`: địa chỉ backend, IP cho mã QR |
| `assets/` | Icon, logo, ảnh màn chờ |

### `src/` – dùng chung (Thành viên 1 giữ)

| Đường dẫn | Chức năng |
|---|---|
| `App.tsx` | Gốc app: bọc các Provider (React Query, Toast, đăng nhập) và điều hướng |
| `api/client.ts` | axios dùng chung: gắn token, bóc `data` khỏi phản hồi, tự làm mới token khi 401, đổi lỗi thành `AppError` có mã |
| `api/tokenStorage.ts` | Lưu access/refresh token bằng expo-secure-store |
| `api/accountApi.ts` | API tài khoản: đăng ký, đăng nhập, đăng xuất, thông tin của tôi |
| `api/postApi.ts` | API bài đăng: danh sách, chi tiết, tạo, sửa, xóa, tải ảnh |
| `api/tradeApi.ts` | API trao đổi: gửi, xem, chấp nhận, từ chối, rút đề xuất |
| `api/giftApi.ts`, `txnApi.ts`, `notificationApi.ts` | *Chưa có* – TV2, TV4 tạo khi làm module |
| `theme/colors.ts` | Bảng màu theo mock UI |
| `theme/spacing.ts` | Lề, bo góc, cỡ chữ, chiều cao vùng chạm |
| `components/Button.tsx` | Nút chính / viền, có trạng thái đang xử lý |
| `components/Chip.tsx` | `Chip` lọc, `ChipGroup` chọn một giá trị trong form, `Segmented` chuyển tab |
| `components/Card.tsx`, `ItemCard.tsx` | Thẻ trắng; thẻ một món đồ (ảnh, tên, nhãn, khoảng cách) |
| `components/StatusTag.tsx` | Nhãn màu trạng thái (Tặng, Trao đổi, Đang chờ, Đã hủy...) |
| `components/ConfirmDialog.tsx` | Hộp thoại xác nhận (mẫu F1.8) |
| `components/ResultScreen.tsx` | Màn kết quả thành công (mẫu F1.4) |
| `components/ScreenHeader.tsx` | Tiêu đề màn: nút quay lại, tiêu đề, logo |
| `components/TextField.tsx` | Ô nhập có nhãn và dòng lỗi |
| `components/PhotoPlaceholder.tsx` | Ảnh hoặc khối xám "Ảnh" khi chưa có ảnh |
| `components/Toast.tsx` | Thanh thông báo ngắn dùng chung (`useToast().show(...)`) |
| `components/StateViews.tsx` | Màn đang tải / lỗi có nút thử lại / danh sách rỗng |
| `components/PlaceholderScreen.tsx` | Màn trống tạm cho các màn chưa làm |
| `components/AppLogo.tsx` | Logo ở góc tiêu đề |
| `components/Avatar.tsx` | Ảnh đại diện tròn, chưa có ảnh thì hiện chữ cái đầu của tên |
| `navigation/RootNavigator.tsx` | Điều hướng gốc: nhóm Đăng nhập và nhóm chính; đăng ký mọi màn con |
| `navigation/MainTabs.tsx` | 5 tab dưới cùng: Trang chủ, Bài đăng, Yêu cầu, Giao dịch, Thông báo |
| `navigation/types.ts` | Tên màn và tham số truyền giữa các màn |
| `types/enums.ts` | Enum khớp backend: trạng thái món, yêu cầu, đề xuất, giao dịch, thông báo, mã lỗi |
| `types/models.ts` | Kiểu dữ liệu API trả về: User, Item, GiftRequest, Offer, Txn, Notification, Page |
| `utils/messages.ts` | Nhãn tiếng Việt của enum, câu báo lỗi, `getErrorMessage()` |
| `utils/tags.ts` | Chọn màu + chữ cho `StatusTag` theo trạng thái |
| `utils/format.ts` | Định dạng khoảng cách, thời gian; ghép địa chỉ ảnh `/uploads/...` |

### `src/features/` – từng module

| Đường dẫn | Chức năng | Chủ |
|---|---|---|
| `account/AuthContext.tsx` | Giữ phiên đăng nhập: `useAuth()` → `user`, `login`, `register`, `logout` | TV1 |
| `account/screens/LoginScreen.tsx`, `RegisterScreen.tsx` | F1.2 Đăng nhập, Đăng ký | TV1 |
| `account/screens/ProfileScreen.tsx` | Tài khoản của tôi: thông tin người dùng, nút Đăng xuất (bấm ảnh đại diện ở Trang chủ) | TV1 |
| `post/screens/HomeScreen.tsx` | F1.1 Trang chủ: tìm kiếm, lọc, sắp theo khoảng cách | TV1 |
| `post/screens/CreatePostScreen.tsx`, `PostSuccessScreen.tsx` | F1.3 Tạo bài, F1.4 Đăng thành công | TV1 |
| `post/screens/MyPostsScreen.tsx`, `MyPostDetailScreen.tsx` | F1.5 Bài đăng của tôi, F1.6 Chi tiết bài của tôi | TV1 |
| `post/screens/EditPostScreen.tsx` | F1.7 Chỉnh sửa bài | TV1 |
| `post/screens/ItemDetailScreen.tsx` | F2.1/F3.1 Chi tiết món đồ (người xem) – nút sang module Tặng/Trao đổi | TV1 |
| `post/components/PostForm.tsx` | Form dùng chung cho tạo và sửa bài: chọn, nén, tải ảnh; lấy vị trí | TV1 |
| `post/components/DeletePostDialog.tsx` | F1.8 Xác nhận xóa | TV1 |
| `post/components/PhotoGallery.tsx`, `InfoRows.tsx` | Ảnh lớn vuốt ngang; thẻ thông tin nhiều dòng | TV1 |
| `post/hooks/useItems.ts` | Hook React Query cho bài đăng; `invalidateItems()` để làm mới danh sách | TV1 |
| `post/hooks/useCurrentLocation.ts` | Lấy vị trí hiện tại và địa chỉ chữ | TV1 |
| `gift/screens/*` | F2.2 – F2.8, Thông báo (đang là màn trống); `MyRequestsScreen.tsx` đã có vỏ 2 tab gắn sẵn `OffersTab` của TV3 | TV2 |
| `trade/screens/PickMyItemScreen.tsx` | F3.2 Chọn món của tôi (lọc món Trao đổi còn khả dụng) | TV3 |
| `trade/screens/ConfirmOfferScreen.tsx`, `OfferSuccessScreen.tsx` | F3.3 Xác nhận đề xuất, F3.4 Gửi đề xuất thành công | TV3 |
| `trade/screens/OfferListScreen.tsx`, `OfferDetailScreen.tsx` | F3.6 Đề xuất nhận được, F3.7 Chi tiết đề xuất | TV3 |
| `trade/components/OffersTab.tsx`, `OfferCard.tsx`, `TradePairCards.tsx` | F3.5 Tab Đề xuất của tôi; thẻ đề xuất; cặp thẻ hai món X ⇄ Y | TV3 |
| `trade/components/AcceptOfferDialog.tsx` | F3.8 Confirm chấp nhận đề xuất | TV3 |
| `trade/hooks/useOffers.ts` | Hook React Query cho đề xuất; tự làm mới danh sách bài đăng khi đổi trạng thái | TV3 |
| `txn/screens/*` | F4.1 – F4.8 (đang là màn trống) | TV4 |

Mỗi module có sẵn các thư mục `screens/`, `hooks/` (hook gọi API), `components/` (component riêng của module).

## Build file APK

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

`EXPO_PUBLIC_API_URL` được gắn vào lúc build: đặt đúng IP máy dùng khi trình bày (hoặc địa chỉ ngrok) trước khi build.
