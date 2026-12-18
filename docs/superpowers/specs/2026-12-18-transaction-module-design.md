# Thiết kế module Giao dịch (Flow 4, Thành viên 4)

Ngày: 2026-12-18. Trạng thái: bản nháp chờ duyệt.

## 1. Mục đích

Ứng dụng tặng và trao đổi đồ cũ có 4 module. Module Giao dịch là điểm cuối của hai luồng Tặng và Trao đổi: sau khi người đăng (A) chấp nhận yêu cầu hoặc đề xuất của người nhận (B), hệ thống tạo giao dịch, và module này quản lý giao dịch cho đến khi Hoàn thành hoặc Đã hủy.

Thành viên 4 làm trọn module gồm cả NestJS và React Native. Thầy chấm theo mức hiểu code của từng người, nên ưu tiên code ngắn, một luồng xử lý rõ ràng, giải thích được và demo được, kể cả các trường hợp hết hạn tự động.

## 2. Hiện trạng (đã kiểm tra trong repo)

- Backend `back/src/modules/transaction/` chỉ có bản khung do TV1 tạo: `TransactionService.createInTransaction(t, CreateTxnParams)` trả dữ liệu giả, không ghi CSDL. TV2 (`gift-request`) và TV3 (`offer`) đã gọi hàm này nên chữ ký phải giữ nguyên.
- `transaction.module.ts` đã import `ItemLockModule` (TV3: `markUnlocked`, `markCompleted`) và `NotificationModule` (TV2). Hằng `TxnStatus`, `CancelStatus`, `TxnItemRole` đã có trong `common/constant.ts`.
- Chưa có bảng `transaction`, `transaction_item`, chưa có controller, DTO, repository, cron.
- App `app/src/features/txn/`: 4 màn (`TransactionsScreen`, `TxnDetailScreen`, `CancelResponseScreen`, `TxnResultScreen`) đều là `PlaceholderScreen`. Route, kiểu `Txn`, `TxnItem` và enum đã khai sẵn. Chưa có `api/txnApi.ts`, hook, `CancelRequestDialog`, `ConfirmCompleteDialog`.
- Hợp đồng chung (`docs/chuan-chung.md`) đã chốt: `GET /transaction`, `GET /transaction/:id`, `POST /transaction/:id/arrived`, `POST /transaction/:id/cancel-request`, `POST /transaction/:id/cancel-respond {accept}`, `POST /transaction/:id/confirm`; `@Cron` mỗi phút; khóa dòng bằng `SELECT ... FOR UPDATE`; thông báo do app tự làm mới mỗi 15 giây.

## 2b. Nguồn mock UI

Mock 8 màn F4.1 đến F4.8 (và toàn bộ 32 màn) là các file PNG tại `/Users/bot473/Downloads/Mock_UI_App_Trao_doi_do/` (ví dụ `F4.2 Chi tiết giao dịch.png`), nằm ngoài repo. Người xây phải xem các ảnh này để dựng giao diện đúng mock.

## 3. Mục tiêu

1. Tạo giao dịch thật từ hàm `createInTransaction` (ghi `transaction`, `transaction_item`), cùng transaction CSDL với bước chấp nhận của TV2 và TV3.
2. Vòng đời: WAITING_HANDOVER, WAITING_CONFIRM, COMPLETED hoặc CANCELLED.
3. Hiển thị tên và số điện thoại đối phương trong chi tiết giao dịch.
4. Hủy giao dịch: B gửi yêu cầu hủy; A chấp nhận hoặc từ chối; A không phản hồi trong 24 giờ thì tự chấp nhận; hủy thì mở khóa món đồ.
5. B không đến: một bên bấm "Tôi đã đến điểm hẹn", quá 30 phút bên kia chưa có mặt thì A hủy được, hoặc hệ thống tự hủy (xem 6.3).
6. Xác nhận hoàn thành: hai bên cùng xác nhận thì COMPLETED; một bên xác nhận trước và bên kia im lặng 24 giờ thì tự COMPLETED. Hoàn thành thì món đồ chuyển COMPLETED và biến khỏi danh sách đang hiển thị.
7. Lưu lịch sử chuyển trạng thái.
8. Gửi thông báo cho mỗi sự kiện của module (loại thông báo đã có trong `NotificationType`).
9. Đủ 8 màn F4.1 đến F4.8 trên điện thoại thật, đúng mock UI, cộng các nút bổ sung ở mục 7.
10. Có kịch bản thử đồng thời và kịch bản hết hạn để demo.

## 4. Không làm (non-goals) và điều phải tránh (anti-goals)

- Không làm hồ sơ người dùng, đánh giá, điểm uy tín (đề bài nói rõ).
- Không hủy được giao dịch từ WAITING_CONFIRM trở đi (quy tắc nghiệp vụ).
- Không sửa code của module TV1, TV2, TV3 ngoài việc họ gọi hàm của em. Cần sửa chung thì báo TV1 và ghi vào `docs/chuan-chung.md`.
- Không dùng hàng đợi (BullMQ) hay thư viện ngoài Expo Go. Không thêm WebSocket hay push thật.
- Anti-goal: hai bên bấm cùng lúc mà cả hai cùng thành công (ví dụ vừa hủy vừa hoàn thành); món đồ kẹt LOCKED sau khi giao dịch đã hủy; code giao dịch rải ở nhiều chỗ khiến không giải thích nổi.

## 5. Các cách đã cân nhắc

| Cách | Ưu | Nhược | Kết luận |
|---|---|---|---|
| 1. Một `TransactionService`, `@Cron` mỗi phút, khóa dòng `transaction` bằng `FOR UPDATE` | Đúng chuẩn chung; mọi chuyển trạng thái (người dùng và cron) đi qua cùng vài hàm nội bộ; dễ giải thích | Độ chính xác theo phút (chấp nhận được) | **Chọn** (quyết định của em, Thành viên 4 đã giao quyền chọn cách làm) |
| 2. Tính hết hạn kiểu lười khi có người đọc | Không cần cron | Không có thông báo, món đồ không được mở khóa nếu không ai mở app; không đạt yêu cầu "tự động" | Loại |
| 3. BullMQ trên Redis cho từng hạn giờ | Chính xác từng giây | Thêm nhiều phần phải giải thích, rủi ro khi demo | Loại |

## 6. Thiết kế backend

### 6.1. Dữ liệu

- `transaction`: `_id`, `type`, `sourceId`, `ownerId` (A), `counterpartId` (B), `status`, `arrivedAt`, `arrivedUserId`, `cancelStatus`, `cancelRequestedBy`, `cancelRequestedAt`, `ownerConfirmedAt`, `counterpartConfirmedAt`, `firstConfirmedAt`, `completedAt`, `cancelledAt`, `createdAt`, `updatedAt`. Các cột này khớp kiểu `Txn` ở app (`types/models.ts`). Quy ước bảng snake_case số ít, cột camelCase, `_id` 32 ký tự.
- `transaction_item`: `transactionId`, `itemId`, `role` (OWNER_ITEM hoặc COUNTERPART_ITEM). Tặng có 1 dòng, Trao đổi 2 dòng.
- `transaction_log` (**bảng mới, chưa có trong chuẩn chung; cần báo cả nhóm**): `_id`, `transactionId`, `fromStatus`, `toStatus`, `actorId` (null nếu hệ thống), `action`, `createdAt`. Ghi mỗi lần đổi `status` hoặc `cancelStatus`, để đáp ứng "Giao dịch và lịch sử trạng thái".
- Số điện thoại không lưu trong giao dịch; đọc từ bảng `user` khi trả chi tiết, và chỉ trả cho hai bên của giao dịch.
- Migration viết theo kiểu có sẵn ở `src/database/migrations/`.

### 6.2. API (đã chốt trong chuẩn chung)

- `GET /transaction?status=&page=&limit=`: giao dịch có tôi là A hoặc B, mới nhất trước, kèm món đồ.
- `GET /transaction/:id`: chi tiết kèm `items`, `owner` và `counterpart` (có `phone`). Người ngoài cuộc nhận 403 FORBIDDEN.
- `POST /transaction/:id/arrived`: một trong hai bên báo đã đến điểm hẹn.
- `POST /transaction/:id/cancel-request`: chỉ B, chỉ khi WAITING_HANDOVER.
- `POST /transaction/:id/cancel-respond {accept}`: chỉ A, chỉ khi `cancelStatus = REQUESTED`.
- `POST /transaction/:id/cancel-direct` (**endpoint mới**, tên là quyết định của em): A hủy khi `now >= arrivedAt + 30 phút`. Cần TV1 ghi thêm vào chuẩn chung.
- `POST /transaction/:id/confirm`: xác nhận đã bàn giao, hoàn thành.
- Mọi endpoint của giao dịch trả giao dịch kèm `actions` (cờ nút bấm cho người xem: `canArrive`, `canConfirm`, `canRequestCancel`, `canRespondCancel`, `canCancelDirect`, `myConfirmed`) và `deadlineAt` (hạn tự động kế tiếp). Server là nơi duy nhất tính các cờ này; app chỉ hiển thị.
- Lỗi theo mã chung: 403 FORBIDDEN, 404 NOT_FOUND, 409 INVALID_STATE. Có Swagger cho mọi endpoint.

### 6.3. Máy trạng thái và quy tắc

- Mọi thay đổi chạy trong một transaction Sequelize, đọc dòng `transaction` với `lock: t.LOCK.UPDATE`, kiểm tra lại trạng thái, rồi mới ghi. Hai thao tác đồng thời thì thao tác sau thấy trạng thái đã đổi và nhận 409 INVALID_STATE.
- Hai hàm nội bộ dùng chung cho người dùng và cron: `cancelInTransaction` (đặt CANCELLED, `cancelledAt`, mở khóa món đồ, thông báo) và `completeInTransaction` (đặt COMPLETED, `completedAt`, `markCompleted` món đồ, thông báo).
- `confirm` lần đầu từ một bên: đặt `ownerConfirmedAt` hoặc `counterpartConfirmedAt`, `firstConfirmedAt`, chuyển WAITING_CONFIRM. Bên kia gọi `confirm` thì hoàn thành. Cùng một bên gọi lại thì 409. Kể từ WAITING_CONFIRM không hủy được.
- `confirm` cũng dừng đồng hồ 30 phút: người có mặt nhận hàng thì bấm xác nhận, nên không cần cột "đã đến" thứ hai.
- `arrived`: chỉ khi WAITING_HANDOVER và chưa có `arrivedAt`; ghi `arrivedAt`, `arrivedUserId` (người bấm trước), thông báo cho bên kia.
- `cancel-request` bị từ chối thì `cancelStatus = REJECTED`; B được gửi lại (quyết định của em).
- Giao dịch đang có yêu cầu hủy mà A bấm `confirm`: cho phép, `confirm` thắng và xóa trạng thái yêu cầu hủy (bàn giao thực tế đã xảy ra). Ghi vào log.
- `cancel-direct` do A bấm, hợp lệ khi `arrivedAt` có, `arrivedUserId = A`, đã quá 30 phút và chưa ai `confirm`. Nếu B mới là người báo đã đến, A không có nút hủy này (B đã tới thì A mới là bên vắng mặt).
- **Cron mỗi phút** (`@nestjs/schedule`), mỗi việc xử lý từng giao dịch trong transaction riêng và kiểm tra lại điều kiện sau khi khóa dòng:
  1. WAITING_HANDOVER, `cancelStatus = REQUESTED`, `cancelRequestedAt + 24 giờ` đã qua: tự chấp nhận hủy.
  2. WAITING_HANDOVER, `arrivedAt + 30 phút` đã qua, không có yêu cầu hủy: tự hủy (bên bấm "đã đến" chờ không ai tới).
  3. WAITING_CONFIRM, `firstConfirmedAt + 24 giờ` đã qua: tự hoàn thành.
- Các mốc thời gian lấy từ biến môi trường: `TXN_ARRIVE_WAIT_MIN` (30), `TXN_CANCEL_AUTO_HOURS` (24), `TXN_CONFIRM_AUTO_HOURS` (24), để lúc demo đặt nhỏ.

### 6.4. Tích hợp

- `createInTransaction` giữ nguyên chữ ký `(t: Transaction, p: CreateTxnParams): Promise<Txn>`; ghi `transaction` và `transaction_item`, ghi log, gửi thông báo TXN_CREATED cho cả hai bên, tất cả trong `t` của TV2 hoặc TV3.
- Không import `GiftRequest` hay `Offer` vào module này để tránh vòng phụ thuộc (đã nêu trong `transaction.module.ts`).
- Thông báo dùng `NotificationType` có sẵn: TXN_CREATED, CANCEL_REQUESTED, CANCEL_ACCEPTED, CANCEL_REJECTED, COMPLETE_CONFIRMED, TXN_COMPLETED, TXN_CANCELLED; `metadata = { refType: 'TXN', refId }`.
- Món đồ: hủy gọi `markUnlocked`, hoàn thành gọi `markCompleted` (món đồ hết xuất hiện trong `GET /item` vì danh sách chỉ lấy AVAILABLE).

## 7. Thiết kế app

- `api/txnApi.ts` và hook (`useTransactions` kiểu `useInfiniteQuery`, `useTxnDetail`, các mutation) theo quy ước hiện có: màn không gọi axios trực tiếp; lỗi hiển thị bằng `useToast().show(getErrorMessage(err))`; nút gửi có `loading={mutation.isPending}`; sau mỗi mutation đổi trạng thái món đồ gọi `invalidateItems(queryClient)`.
- F4.1 `TransactionsScreen`: danh sách thẻ, nhãn trạng thái; tự làm mới định kỳ khi màn đang mở.
- F4.2 và F4.6 `TxnDetailScreen`: nội dung đổi theo trạng thái và vai trò A hoặc B (thanh tiến trình 3 bước, cặp món đồ X và Y, khối liên hệ có nút Gọi điện, ghi chú theo trạng thái). Nút theo trạng thái:
  - WAITING_HANDOVER: "Đã bàn giao, Xác nhận hoàn thành" (mở F4.5), "Yêu cầu hủy giao dịch" (chỉ B, mở F4.3).
  - **Nút ngoài mock:** "Tôi đã đến điểm hẹn" (hai bên, khi chưa ai bấm) và "Hủy vì đối phương không đến" (chỉ A, sáng sau 30 phút). Thiết kế nút theo `theme`, cùng kiểu với nút hiện có. Báo TV1 là mock cần cập nhật.
  - A thấy banner "B đã gửi yêu cầu hủy" kèm nút mở F4.4.
  - WAITING_CONFIRM: banner bên nào đã xác nhận, hạn còn lại; nếu mình chưa xác nhận thì vẫn hiện nút xác nhận; nếu mình đã xác nhận thì nút "Đang chờ đối phương xác nhận" bị vô hiệu.
- F4.3 `CancelRequestDialog` (modal), F4.5 `ConfirmCompleteDialog` (modal), F4.4 `CancelResponseScreen`, F4.7 và F4.8 `TxnResultScreen` (tham số `result`), dùng `ConfirmDialog`, `ResultScreen` có sẵn.
- Màn kết quả mở từ hành động của chính mình; khi hủy hoặc hoàn thành xảy ra do cron hoặc do đối phương, người kia thấy trạng thái đã đổi lúc làm mới và qua thông báo (không ép chuyển màn).
- Chỉ sửa `src/features/txn` và `src/api/txnApi.ts`; giữ tên file và `export default`.

## 8. Kiểm thử và demo

- `scripts/test-txn.ts` trong module transaction (cùng kiểu `test-concurrency.ts` của TV2 và TV3): bấm đồng thời cùng lúc `confirm` hai bên, hủy và hoàn thành cùng lúc, hai `cancel-respond`; kết quả: không có trạng thái sai, món đồ đúng trạng thái cuối.
- Kịch bản hết hạn: hạ các biến môi trường xuống 1 phút, chạy cron, kiểm tra tự hủy, tự chấp nhận hủy, tự hoàn thành, và món đồ được mở khóa hoặc hoàn thành.
- Chạy trên điện thoại thật với 2 tài khoản A và B cho cả luồng Tặng và Trao đổi.
- `npm run typecheck` ở app và build ở back phải sạch.

## 9. Ràng buộc

- Công nghệ nhóm đã chốt: React Native (Expo SDK 58, React Navigation 7, chỉ thư viện chạy được Expo Go), NestJS 11, Sequelize, PostgreSQL 15, Redis 7, Docker Compose.
- Git: nhánh riêng cho TV4 (hiện chưa tạo), commit dạng `[txn] Động từ + nội dung`, gộp qua pull request. Việc tạo nhánh và commit do Thành viên 4 quyết định.
- Phần dùng chung (theme, components, `types`) chỉ sửa khi TV1 đồng ý và `chuan-chung.md` được cập nhật.

## 10. Việc của người làm tiếp và điểm chờ xác nhận

- **Quyết định của Thành viên 4:** làm một pha, làm hết cùng lúc (kể cả `cancel-direct`, `transaction_log` và hai nút ngoài mock), rồi báo TV1 cập nhật chuẩn chung và mock. Rủi ro đã biết: nếu TV1 từ chối thì phải gỡ phần đó; cron tự hủy sau 30 phút vẫn là đường dự phòng.

- Tên cuối của endpoint `cancel-direct` và bảng `transaction_log` cần cả nhóm (TV1 giữ chuẩn chung) đồng ý.
- Thông báo "đến hạn xác nhận hoàn thành" của đề bài: hiện chưa có loại riêng trong `NotificationType`. Quyết định của em: dùng COMPLETE_CONFIRMED khi một bên xác nhận (nhắc bên kia) và TXN_COMPLETED khi cron tự hoàn thành; không thêm loại mới nếu chưa cần.
- Chi tiết kỹ thuật (đặt tên file, DTO, repository, cách đặt migration) để người làm tiếp quyết định theo quy ước của module `offer` và `gift-request`.
