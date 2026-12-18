# Module Giao dịch (TV4) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xây module Giao dịch thật (NestJS + React Native): tạo giao dịch, hủy, xác nhận hoàn thành, hết hạn tự động, 8 màn F4.1 đến F4.8.

**Architecture:** Một `TransactionService` giữ mọi chuyển trạng thái; mỗi thao tác chạy trong transaction Sequelize và khóa dòng `transaction` bằng `FOR UPDATE`. `@Cron` mỗi phút gọi `runExpiry()`, đi qua cùng hai hàm nội bộ `cancelInTransaction` và `completeInTransaction` như thao tác của người dùng. Server trả sẵn cờ `actions` trong chi tiết giao dịch để app chỉ việc hiển thị nút.

**Tech Stack:** NestJS 11, Sequelize (sequelize-typescript), PostgreSQL 15, @nestjs/schedule; Expo SDK 58, React Native 0.88, React Navigation 7, TanStack Query, TypeScript strict.

**Spec:** `app/docs/superpowers/specs/2026-12-18-transaction-module-design.md`. Mock UI: `/Users/bot473/Downloads/Mock_UI_App_Trao_doi_do/F4.*.png`. Hợp đồng chung: `app/docs/chuan-chung.md`.

## Global Constraints

- Giữ nguyên chữ ký `createInTransaction(t: Transaction, p: CreateTxnParams): Promise<Txn>` (TV2, TV3 đang gọi).
- Trạng thái: `WAITING_HANDOVER → WAITING_CONFIRM → COMPLETED`; `WAITING_HANDOVER → CANCELLED`. Không hủy được từ `WAITING_CONFIRM`.
- Mốc giờ từ biến môi trường: `TXN_ARRIVE_WAIT_MIN=30`, `TXN_CANCEL_AUTO_HOURS=24`, `TXN_CONFIRM_AUTO_HOURS=24`.
- Bảng snake_case số ít, cột camelCase, `_id` chuỗi 32 ký tự, enum UPPER_SNAKE.
- Lỗi: 403 FORBIDDEN, 404 NOT_FOUND, 409 INVALID_STATE. App hiển thị lỗi bằng `useToast().show(getErrorMessage(err))`, không hiện message của server.
- App: màn không gọi axios trực tiếp (`api/txnApi.ts` → hook → màn); màu và cỡ chữ chỉ lấy từ `theme`; nút gửi có `loading={mutation.isPending}`; sau mutation đổi trạng thái gọi `invalidateItems(queryClient)`; chỉ sửa `src/features/txn` và `src/api/txnApi.ts`, giữ tên file và `export default` của 4 màn có sẵn.
- Không thêm thư viện ngoài Expo Go. Không import `GiftRequest` hay `Offer` vào module transaction.
- Commit dạng `[txn] Động từ + nội dung`. Các bước Commit chỉ là điểm dừng đề xuất; chỉ commit khi Chồng yêu cho phép.
- Chạy lệnh backend trong `back/`, lệnh app trong `app/`.

## Review Focus

1. Cùng một người bấm `confirm` hai lần liên tiếp: lần hai trả 409 INVALID_STATE, không hoàn thành sớm.
2. Người dùng và cron thao tác cùng giao dịch cùng lúc (ví dụ A `cancel-respond` đúng lúc cron tự chấp nhận): chỉ một bên thành công, món đồ không bị mở khóa hai lần.
3. Người ngoài giao dịch gọi `GET /transaction/:id`: 403 và không lộ số điện thoại.
4. Giao dịch Trao đổi (2 món) và Tặng (1 món) đều mở khóa hoặc hoàn thành đủ mọi món khi hủy hoặc hoàn thành.
5. Một giao dịch lỗi trong cron (ví dụ món đồ không còn LOCKED) không làm cron bỏ qua các giao dịch còn lại.

---

## File Structure

Backend (`back/src/modules/transaction/`):
- `common/constant.ts` (sửa): thêm `TxnLogAction`.
- `common/txn-config.ts` (mới): đọc 3 biến môi trường.
- `entities/transaction.entity.ts` (sửa): đủ cột, thêm `TxnActions`.
- `models/transaction.model.ts`, `transaction-item.model.ts`, `transaction-log.model.ts` (mới).
- `repositories/transaction.repository.ts` (mới): khóa dòng, truy vấn danh sách, chi tiết.
- `services/transaction.service.ts` (sửa): toàn bộ logic.
- `services/transaction.cron.ts` (mới): `@Cron`.
- `controllers/transaction.controller.ts`, `dto/query-transaction.dto.ts` (mới).
- `scripts/test-txn.ts` (mới): kịch bản kiểm thử.
- Sửa: `transaction.module.ts`, `common/constants/entity.constant.ts` (`EntityTable`), nơi đăng ký model (`modules/repository/common/sequelize-model.ts`), `simple.env`.

App (`app/src/`): `api/txnApi.ts`; `features/txn/hooks/useTransactions.ts`; `features/txn/components/TxnItemsPair.tsx`, `TxnStepper.tsx`, `CancelRequestDialog.tsx`, `ConfirmCompleteDialog.tsx`; `features/txn/screens/*` (4 màn có sẵn); `types/models.ts` (thêm `actions`, `deadlineAt`).

---

### Task 1: Model, bảng, cấu hình, `createInTransaction` thật

**Files:**
- Create: `models/transaction.model.ts`, `models/transaction-item.model.ts`, `models/transaction-log.model.ts`, `common/txn-config.ts`, `repositories/transaction.repository.ts`, `scripts/test-txn.ts`
- Modify: `common/constant.ts`, `entities/transaction.entity.ts`, `services/transaction.service.ts`, `transaction.module.ts`, `common/constants/entity.constant.ts`, `modules/repository/common/sequelize-model.ts`, `simple.env`

**Interfaces:**
- Produces:
  - `enum TxnLogAction { CREATED, ARRIVED, CANCEL_REQUESTED, CANCEL_REJECTED, CANCELLED, CONFIRMED, COMPLETED }` (giá trị chuỗi trùng tên).
  - `txnConfig(): { arriveWaitMs: number; cancelAutoMs: number; confirmAutoMs: number }` (đọc env mỗi lần gọi, để script đổi giá trị lúc chạy).
  - `TransactionRepository.lockById(id: string, t: Transaction): Promise<TransactionModel | null>`.
  - `TransactionService.writeLog(t: Transaction, txnId: string, from: string | null, to: string, actorId: string | null, action: TxnLogAction): Promise<void>` (private).
  - Entity `Txn` có đủ cột như spec mục 6.1.

- [ ] **Step 1: Viết kịch bản thất bại** — trong `scripts/test-txn.ts` tạo khung chạy giống `offer/scripts/test-concurrency.ts` (NestFactory.createApplicationContext, `assert`, tạo user bằng `UserRepository`, món đồ bằng `ItemModel.create`, dọn dữ liệu cuối script). Thêm kịch bản `createGivewayTxn`: trong `sequelize.transaction` gọi `createInTransaction` với `type: GIVEAWAY, itemIds: [X]`, rồi assert: có đúng 1 dòng `TransactionModel` trạng thái `WAITING_HANDOVER` và `cancelStatus = NONE`; 1 dòng `transaction_item` role `OWNER_ITEM`; 1 dòng `transaction_log` `action = CREATED`; 2 thông báo `TXN_CREATED` (cho A và B). Thêm kịch bản Trao đổi: `itemIds: [X, Y]` → 2 dòng `transaction_item` (X là OWNER_ITEM, Y là COUNTERPART_ITEM).
- [ ] **Step 2: Chạy, thấy thất bại** — `npx ts-node -r tsconfig-paths/register src/modules/transaction/scripts/test-txn.ts`; Expected: lỗi biên dịch hoặc "THẤT BẠI" vì chưa có model.
- [ ] **Step 3: Tạo 3 model** — theo mẫu `offer/models/offer.model.ts` (`@Table({ tableName: EntityTable.X })`, `@StrObjectId()`, enum bằng `DataType.ENUM(...Object.values(...))`). Thêm `TRANSACTION`, `TRANSACTION_ITEM`, `TRANSACTION_LOG` vào `EntityTable` (giá trị `'transaction'`, `'transaction_item'`, `'transaction_log'`). Chỉ mục: `transaction` theo `ownerId`, `counterpartId`, `status`; `transaction_item` khóa chính `(transactionId, itemId)`; `transaction_log` theo `transactionId`. Đăng ký model ở nơi `OfferModel` được đăng ký. Kiểm tra `database.module.ts`: nếu `DB_SYNC` tự tạo bảng thì không cần migration; nếu không, thêm migration `20261218-transaction-tables` vào `migrations/index.ts` theo mẫu có sẵn.
- [ ] **Step 4: Mở rộng entity `Txn`** — đủ cột spec 6.1; thêm `type TxnActions = { canArrive; canConfirm; canRequestCancel; canRespondCancel; canCancelDirect: boolean; myConfirmed: boolean }` và field tùy chọn `actions?: TxnActions`, `deadlineAt?: Date | null`, `items?`, `owner?`, `counterpart?`.
- [ ] **Step 5: Implement `createInTransaction`** thật trong `TransactionService`: ghi `transaction` (id từ `generateObjectId()`), `transaction_item` (phần tử đầu = OWNER_ITEM, phần tử sau = COUNTERPART_ITEM), log `CREATED`, gửi `NotificationService.send(t, userId, NotificationType.TXN_CREATED, ..., RefType.TXN, txn._id)` cho A và B. Tiêm `NotificationService` và `TransactionRepository`; thêm repository vào `providers` của module. Thêm 3 biến env vào `simple.env` (giá trị 30, 24, 24).
- [ ] **Step 6: Chạy lại, thấy đạt** — cùng lệnh Step 2; Expected: in "ĐẠT" cho 2 kịch bản tạo giao dịch. Chạy thêm `npm run build`; Expected: không lỗi. Chạy `npx ts-node -r tsconfig-paths/register src/modules/offer/scripts/test-concurrency.ts`; Expected: vẫn đạt (không phá TV3).
- [ ] **Step 7: Commit** — `[txn] Thêm model và tạo giao dịch thật`.

---

### Task 2: API danh sách và chi tiết

**Files:** Create `controllers/transaction.controller.ts`, `dto/query-transaction.dto.ts`; Modify `repositories/transaction.repository.ts`, `services/transaction.service.ts`, `transaction.module.ts`, `scripts/test-txn.ts`.

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `TransactionService.list(userId: string, query: QueryOption, status?: TxnStatus): Promise<PageableDto<Txn>>`
  - `TransactionService.getDetail(id: string, userId: string): Promise<Txn>`: kèm `items` (mỗi `TxnItem` có `item` với `photos`), `owner` và `counterpart` (`_id, fullname, phone`), `actions`, `deadlineAt`.
  - `TransactionService.buildActions(txn: Txn, userId: string, now = new Date()): TxnActions` và `computeDeadline(txn: Txn): Date | null` (public để cron và script dùng).
  - `GET /transaction?status=&page=&limit=`, `GET /transaction/:id` (controller `@Auth()`, `@ApiTags('transaction')`, mẫu `offer.controller.ts`).
- Quy tắc `buildActions` (A = ownerId, B = counterpartId; `wait = txnConfig().arriveWaitMs`):
  - `canArrive`: `WAITING_HANDOVER`, `arrivedAt` rỗng.
  - `canConfirm`: không phải `CANCELLED` hay `COMPLETED`, và người xem chưa xác nhận.
  - `canRequestCancel`: người xem là B, `WAITING_HANDOVER`, `cancelStatus != REQUESTED`.
  - `canRespondCancel`: người xem là A, `WAITING_HANDOVER`, `cancelStatus = REQUESTED`.
  - `canCancelDirect`: người xem là A, `WAITING_HANDOVER`, `arrivedUserId = A`, `now >= arrivedAt + wait`.
  - `myConfirmed`: cột `ownerConfirmedAt` hoặc `counterpartConfirmedAt` của người xem khác rỗng.
- `computeDeadline`: `REQUESTED` → `cancelRequestedAt + cancelAutoMs`; `WAITING_CONFIRM` → `firstConfirmedAt + confirmAutoMs`; `arrivedAt` có và `WAITING_HANDOVER` → `arrivedAt + arriveWaitMs`; còn lại `null`.

- [ ] **Step 1: Thêm kịch bản thất bại** — `listAndDetail`: A và B tạo giao dịch; `list(A.id, {page:1,limit:20})` có `total = 1`, `list(C.id)` có `total = 0`; `list(A.id, q, COMPLETED)` rỗng; `getDetail(id, A.id)` có `counterpart.phone` bằng số của B; `getDetail(id, C.id)` ném lỗi mã `FORBIDDEN`; `getDetail('khong-co', A.id)` ném `NOT_FOUND`; `buildActions` cho A: `canConfirm = true`, `canArrive = true`, `canRequestCancel = false`; cho B: `canRequestCancel = true`.
- [ ] **Step 2: Chạy, thấy thất bại** — lệnh script ở Task 1; Expected: "THẤT BẠI" hoặc thiếu hàm.
- [ ] **Step 3: Implement repository + service + controller** — truy vấn danh sách đếm `_id` trước rồi JOIN (cách `offer.repository.ts: findPageWithDetails`, tránh sai `total` khi JOIN ảnh); `where` là `ownerId = userId OR counterpartId = userId`, sắp `createdAt DESC`. Chỉ gửi `phone` khi người xem là một trong hai bên (luôn đúng vì đã chặn ở trên). `ApiError.Forbidden` (kiểm tra `api-error.ts`; thêm nếu chưa có) và `ApiError.NotFound`. DTO `QueryTransactionDto { status?: TxnStatus }` có `@IsOptional @IsEnum`.
- [ ] **Step 4: Chạy lại, thấy đạt** — Expected: đạt `listAndDetail`; `npm run build` sạch; mở `/api/docs` thấy nhóm `transaction`.
- [ ] **Step 5: Commit** — `[txn] Thêm API danh sách và chi tiết giao dịch`.

---

### Task 3: `arrived` và `confirm` (kèm hoàn thành)

**Files:** Modify `services/transaction.service.ts`, `controllers/transaction.controller.ts`, `scripts/test-txn.ts`.

**Interfaces:**
- Consumes: Task 1, 2; `ItemLockService.markCompleted(t, itemIds)`.
- Produces:
  - `arrived(id: string, userId: string): Promise<Txn>` (`POST /transaction/:id/arrived`)
  - `confirm(id: string, userId: string): Promise<Txn>` (`POST /transaction/:id/confirm`)
  - private `completeInTransaction(t: Transaction, txn: TransactionModel, actorId: string | null): Promise<void>`: đặt `COMPLETED`, `completedAt`, `markCompleted` mọi món của giao dịch, log `COMPLETED`, thông báo `TXN_COMPLETED` cho cả hai.
  - private `loadForUpdate(t, id, userId): Promise<TransactionModel>`: khóa dòng, 404 nếu không có, 403 nếu người gọi không phải A hay B.

- [ ] **Step 1: Thêm kịch bản thất bại** —
  - `arrivedFlow`: B `arrived` → `arrivedAt` có, `arrivedUserId = B`; A `arrived` sau đó → 409 `INVALID_STATE`; người ngoài → `FORBIDDEN`.
  - `confirmBoth`: A `confirm` → `WAITING_CONFIRM`, `firstConfirmedAt` có, `ownerConfirmedAt` có, B nhận thông báo `COMPLETE_CONFIRMED`; A `confirm` lần hai → 409 (Review Focus 1); B `confirm` → `COMPLETED`, `completedAt` có, mọi món `ItemStatus.COMPLETED`, log có `CONFIRMED` và `COMPLETED`.
  - `confirmClearsCancelRequest`: giao dịch đang `cancelStatus = REQUESTED` (đặt thẳng bằng `TransactionModel.update`), A `confirm` → `cancelStatus = NONE`, `status = WAITING_CONFIRM`.
  - Kiểm tra cho cả giao dịch Trao đổi (2 món đều `COMPLETED`).
- [ ] **Step 2: Chạy, thấy thất bại** — Expected: thiếu hàm hoặc "THẤT BẠI".
- [ ] **Step 3: Implement** — mỗi hàm chạy trong `sequelize.transaction` và `loadForUpdate`. `arrived`: chỉ `WAITING_HANDOVER` và `arrivedAt` rỗng, không gửi thông báo (`NotificationType` không có loại phù hợp), chỉ ghi log `ARRIVED`). `confirm`: bên này đã xác nhận → 409; trạng thái phải là `WAITING_HANDOVER` hoặc `WAITING_CONFIRM`; đặt cột của mình; nếu cột của bên kia đã có thì gọi `completeInTransaction`, nếu chưa thì đặt `firstConfirmedAt`, đổi `WAITING_CONFIRM`, xóa `cancelStatus` về `NONE`, log `CONFIRMED`, thông báo `COMPLETE_CONFIRMED` cho bên kia. Controller: hai endpoint `@Post(':id/arrived')`, `@Post(':id/confirm')`.
- [ ] **Step 4: Chạy lại, thấy đạt** — Expected: đạt 3 kịch bản; `npm run build` sạch.
- [ ] **Step 5: Commit** — `[txn] Thêm báo đã đến và xác nhận hoàn thành`.

---

### Task 4: Hủy giao dịch (`cancel-request`, `cancel-respond`, `cancel-direct`)

**Files:** Modify `services/transaction.service.ts`, `controllers/transaction.controller.ts`, `dto/` (thêm `respond-cancel.dto.ts`), `scripts/test-txn.ts`.

**Interfaces:**
- Consumes: Task 3 (`loadForUpdate`); `ItemLockService.markUnlocked`.
- Produces:
  - `requestCancel(id, userId): Promise<Txn>`: `POST /transaction/:id/cancel-request` (chỉ B).
  - `respondCancel(id, userId, accept: boolean): Promise<Txn>`: `POST /transaction/:id/cancel-respond`, body `{ accept: boolean }` (`RespondCancelDto` với `@IsBoolean`; chỉ A).
  - `cancelDirect(id, userId): Promise<Txn>`: `POST /transaction/:id/cancel-direct` (chỉ A).
  - private `cancelInTransaction(t: Transaction, txn: TransactionModel, actorId: string | null, action: TxnLogAction): Promise<void>`: đặt `CANCELLED`, `cancelledAt`, `markUnlocked` mọi món, log, thông báo `TXN_CANCELLED` cho cả hai.

- [ ] **Step 1: Thêm kịch bản thất bại** —
  - `cancelAccepted`: B `requestCancel` → `cancelStatus = REQUESTED`, `cancelRequestedBy = B`, `cancelRequestedAt` có, A nhận `CANCEL_REQUESTED`; A `respondCancel(true)` → `CANCELLED`, mọi món `AVAILABLE`, B nhận `CANCEL_ACCEPTED`.
  - `cancelRejected`: A `respondCancel(false)` → `cancelStatus = REJECTED`, trạng thái vẫn `WAITING_HANDOVER`, B nhận `CANCEL_REJECTED`; B gửi lại được (`REQUESTED` lần nữa).
  - `cancelGuards`: A gọi `requestCancel` → 409/403 theo quy tắc `buildActions` (chọn 403 `FORBIDDEN` khi sai vai, 409 `INVALID_STATE` khi sai trạng thái); `respondCancel` khi chưa `REQUESTED` → 409; `requestCancel` từ `WAITING_CONFIRM` → 409.
  - `cancelDirect`: trước 30 phút → 409; đặt `arrivedAt` lùi quá `arriveWaitMs` và `arrivedUserId = A` bằng `TransactionModel.update` → `CANCELLED`, món mở khóa; khi `arrivedUserId = B` → 403.
  - `cancelVsConfirmRace`: `Promise.allSettled([respondCancel(true), confirm(B)])` (giao dịch đang `REQUESTED`): đúng một thao tác thành công, trạng thái cuối nhất quán (`CANCELLED` + món `AVAILABLE`, hoặc `WAITING_CONFIRM` + món vẫn `LOCKED`), không bao giờ `CANCELLED` mà món `COMPLETED` (Review Focus 2).
- [ ] **Step 2: Chạy, thấy thất bại** — Expected: thiếu hàm.
- [ ] **Step 3: Implement** — dùng `loadForUpdate` và kiểm tra lại điều kiện bên trong khóa. `requestCancel` ghi đè `cancelRequestedAt` khi gửi lại. Log `CANCEL_REQUESTED`, `CANCEL_REJECTED`, `CANCELLED`.
- [ ] **Step 4: Chạy lại, thấy đạt** — Expected: đạt cả 5 kịch bản; chạy lặp lại 5 lần kịch bản `cancelVsConfirmRace` vẫn đạt.
- [ ] **Step 5: Commit** — `[txn] Thêm hủy giao dịch`.

---

### Task 5: Cron hết hạn tự động

**Files:** Create `services/transaction.cron.ts`; Modify `services/transaction.service.ts`, `transaction.module.ts`, `scripts/test-txn.ts`.

**Interfaces:**
- Consumes: Task 3, 4.
- Produces:
  - `TransactionService.runExpiry(now: Date = new Date()): Promise<{ cancelAccepted: number; noShowCancelled: number; autoCompleted: number }>`.
  - `TransactionCron.handle(): Promise<void>` với `@Cron(CronExpression.EVERY_MINUTE)`, gọi `runExpiry()`, bắt và ghi lỗi bằng `Logger`; đăng ký vào `providers`.
- Điều kiện (khớp spec 6.3): (1) `WAITING_HANDOVER`, `REQUESTED`, `cancelRequestedAt + cancelAutoMs <= now` → `cancelInTransaction(t, txn, null, CANCELLED)`; (2) `WAITING_HANDOVER`, `cancelStatus != REQUESTED`, `arrivedAt + arriveWaitMs <= now` → hủy; (3) `WAITING_CONFIRM`, `firstConfirmedAt + confirmAutoMs <= now` → `completeInTransaction`.

- [ ] **Step 1: Thêm kịch bản thất bại** — `expiry`: tạo 3 giao dịch rồi đặt thời gian lùi bằng `TransactionModel.update`: (1) `REQUESTED` quá hạn; (2) `arrivedAt` quá hạn; (3) `WAITING_CONFIRM` quá hạn. `runExpiry()` trả `{1,1,1}`; (1) và (2) `CANCELLED` với món `AVAILABLE`, (3) `COMPLETED` với món `COMPLETED`; gọi `runExpiry()` lần hai trả `{0,0,0}`. Thêm: giao dịch chưa quá hạn không bị đụng; một giao dịch có món không còn `LOCKED` (đặt bằng `ItemModel.update`) làm `runExpiry` ghi lỗi nhưng vẫn xử lý giao dịch khác (Review Focus 5); `runExpiry` và `respondCancel(true)` chạy song song trên cùng giao dịch `REQUESTED` quá hạn: tổng số lần hủy bằng 1.
- [ ] **Step 2: Chạy, thấy thất bại** — Expected: thiếu `runExpiry`.
- [ ] **Step 3: Implement `runExpiry`** — mỗi nhóm: truy vấn `_id` ứng viên (không khóa), rồi từng `_id` chạy một `sequelize.transaction` riêng, `lockById`, **kiểm tra lại điều kiện** sau khóa, bỏ qua nếu đã đổi; lỗi từng giao dịch bắt lại và `logger.error`.
- [ ] **Step 4: Chạy lại, thấy đạt** — Expected: đạt `expiry`. Chạy `npm run start:dev` với `TXN_ARRIVE_WAIT_MIN=1`, quan sát log cron mỗi phút không lỗi.
- [ ] **Step 5: Commit** — `[txn] Thêm cron hết hạn tự động`.

---

### Task 6: App — API, hook, kiểu dữ liệu, nhãn

**Files:** Create `src/api/txnApi.ts`, `src/features/txn/hooks/useTransactions.ts`; Modify `src/types/models.ts`, `src/utils/messages.ts` và `src/utils/tags.ts` (nếu thiếu nhãn `CancelStatus`).

**Interfaces:**
- Produces:
  - Kiểu `TxnActions` và `Txn.actions?`, `Txn.deadlineAt?: string | null` (giống backend).
  - `txnApi`: `list(status?: TxnStatus, page = 1, limit = 20)`, `get(id)`, `arrived(id)`, `confirm(id)`, `requestCancel(id)`, `respondCancel(id, accept: boolean)`, `cancelDirect(id)`; mỗi hàm trả `Txn` (theo mẫu `tradeApi.ts`).
  - `txnKeys`, `useTxnList(status?)` (`useInfiniteQuery`, `refetchInterval: 15_000`), `useTxn(id)` (`useQuery`, `refetchInterval: 15_000`), và mutation `useArrived`, `useConfirm`, `useRequestCancel`, `useRespondCancel`, `useCancelDirect` (mỗi cái `onSuccess` làm mới `txnKeys.all`, `notificationKeys.all`, và `invalidateItems`).

- [ ] **Step 1: Viết API và hook** theo đúng mẫu `tradeApi.ts` và `useOffers.ts`; `txnStatusLabel` đã có ở `messages.ts` (kiểm tra), thêm `txnStatusTag` ở `tags.ts` nếu chưa có: `WAITING_HANDOVER` → `gift`, `WAITING_CONFIRM` → `pending`, `COMPLETED` → `gift`, `CANCELLED` → `danger` (khớp mock F4.1).
- [ ] **Step 2: Kiểm tra** — `npm run typecheck`; Expected: không lỗi.
- [ ] **Step 3: Commit** — `[txn] Thêm API và hook giao dịch ở app`.

---

### Task 7: App — F4.1 danh sách giao dịch

**Files:** Modify `src/features/txn/screens/TransactionsScreen.tsx`; Create `src/features/txn/components/TxnCard.tsx`.

**Interfaces:** Consumes `useTxnList`, `ItemCard` hoặc `Card`, `StatusTag`, `StateViews` (loading, empty, error có sẵn). Chạm thẻ → `navigation.navigate('TxnDetail', { txnId })`.

- [ ] **Step 1: Dựng màn** theo `F4.1 Danh sách giao dịch.png`: tiêu đề "Giao dịch"; thẻ gồm ảnh món (`PhotoPlaceholder`), tên (Trao đổi: "<X> đổi <Y>"), nhãn loại, nhãn trạng thái; thêm hàng chip lọc (Tất cả, Chờ bàn giao, Hoàn thành, Đã hủy) nếu `Chip` hỗ trợ; kéo để làm mới; cuộn tải thêm.
- [ ] **Step 2: Kiểm tra** — `npm run typecheck` sạch; chạy `npx expo start`, trên máy thật đăng nhập A, thấy giao dịch đã tạo ở Task 1 qua luồng Tặng; ảnh chụp đối chiếu mock.
- [ ] **Step 3: Commit** — `[txn] Dựng màn danh sách giao dịch`.

---

### Task 8: App — F4.2/F4.6 chi tiết, F4.3 và F4.5 dialog

**Files:** Modify `screens/TxnDetailScreen.tsx`; Create `components/TxnStepper.tsx`, `TxnItemsPair.tsx`, `CancelRequestDialog.tsx`, `ConfirmCompleteDialog.tsx`.

**Interfaces:**
- Consumes: `useTxn`, các mutation Task 6, `ConfirmDialog`, `Button`, `Linking.openURL('tel:...')`.
- Produces: `TxnStepper({ status }: { status: TxnStatus })` (3 bước: Chờ bàn giao, Chờ xác nhận, Hoàn thành); `TxnItemsPair({ txn, myId })` ("Món của bạn (X)" và "Món nhận về (Y)" tùy vai; Tặng chỉ 1 món); `CancelRequestDialog({ visible, loading, onConfirm, onCancel })` (văn bản đúng mock F4.3); `ConfirmCompleteDialog` (văn bản đúng mock F4.5).

- [ ] **Step 1: Dựng màn** theo mock F4.2 và F4.6: thẻ trạng thái + loại + `TxnStepper`; `TxnItemsPair`; khối liên hệ (tên, số điện thoại, nút "Gọi điện"); ghi chú theo trạng thái và `deadlineAt` (đếm còn lại dạng "còn X giờ Y phút"). Nút chỉ dựa vào `txn.actions`: "Tôi đã đến điểm hẹn" (`canArrive`), "Đã bàn giao – Xác nhận hoàn thành" (`canConfirm`, mở `ConfirmCompleteDialog`), "Yêu cầu hủy giao dịch" (`canRequestCancel`, mở `CancelRequestDialog`), "Hủy vì đối phương không đến" (`canCancelDirect`), banner "Đối phương đã gửi yêu cầu hủy" + nút mở `CancelResponse` (`canRespondCancel`); `myConfirmed` thì hiện nút vô hiệu "Đang chờ đối phương xác nhận" (mock F4.6). Sau mutation: nếu giao dịch thành `COMPLETED` hoặc `CANCELLED` thì `navigation.replace('TxnResult', { txnId, result })`, còn lại ở lại màn. Mọi lỗi qua `useToast`.
- [ ] **Step 2: Kiểm tra** — `npm run typecheck` sạch. Trên 2 máy (hoặc 2 tài khoản): chạy kịch bản tay: B bấm "Tôi đã đến" → hiện đồng hồ; A bấm "Xác nhận hoàn thành" → màn A thành F4.6, màn B (sau tối đa 15 giây) có nút xác nhận; B xác nhận → cả hai thành `COMPLETED`. Ảnh chụp đối chiếu mock.
- [ ] **Step 3: Commit** — `[txn] Dựng màn chi tiết giao dịch và hai hộp thoại`.

---

### Task 9: App — F4.4 xử lý hủy, F4.7/F4.8 kết quả

**Files:** Modify `screens/CancelResponseScreen.tsx`, `screens/TxnResultScreen.tsx`.

**Interfaces:** Consumes `useTxn(txnId)`, `useRespondCancel`, `ResultScreen` (`variant: 'success' | 'danger'`). `TxnResult` nhận `{ txnId, result: 'COMPLETED' | 'CANCELLED' }`.

- [ ] **Step 1: `CancelResponseScreen`** theo mock F4.4: người gửi hủy + "Gửi yêu cầu hủy X giờ trước" (từ `cancelRequestedAt`), thẻ món đồ, banner vàng 24 giờ, nút "Chấp nhận hủy" (`respondCancel(true)` → `replace('TxnResult', {result:'CANCELLED'})`) và "Từ chối" (`respondCancel(false)` → `goBack`).
- [ ] **Step 2: `TxnResultScreen`** theo mock F4.7 và F4.8: `COMPLETED` dùng `variant='success'`, mô tả "Cảm ơn bạn. Bài đăng liên quan đã được gỡ khỏi danh sách đang hiển thị."; `CANCELLED` dùng `variant='danger'`, mô tả "Các món đồ liên quan đã được mở khóa và hiển thị lại để nhận yêu cầu hoặc đề xuất mới."; nút chính "Về trang chủ", nút phụ "Xem danh sách giao dịch" (mở tab `Transactions`).
- [ ] **Step 3: Kiểm tra** — `npm run typecheck` sạch; chạy kịch bản tay trên máy thật: B xin hủy → A nhận thông báo (tab Thông báo) → mở F4.4 → chấp nhận → cả hai thấy món đồ trở lại ở Trang chủ.
- [ ] **Step 4: Commit** — `[txn] Dựng màn xử lý hủy và màn kết quả`.

---

### Task 10: Tài liệu chung, kịch bản demo, rà soát cuối

**Files:** Modify `app/docs/chuan-chung.md` (bảng API: thêm `POST /transaction/:id/cancel-direct`; bảng dữ liệu: thêm `transaction_log`; mục 6: hai nút ngoài mock), `app/docs/superpowers/specs/2026-12-18-transaction-module-design.md` (thêm `actions`, `deadlineAt`), `back/README.md` hoặc `app/docs/huong-dan-chay.md` (cách chạy `test-txn.ts` và đặt 3 biến thời gian khi demo).

- [ ] **Step 1: Cập nhật tài liệu** — như liệt kê; ghi rõ là TV4 đề xuất và cần TV1 xác nhận.
- [ ] **Step 2: Chạy toàn bộ** — `npm run build` (back), `npx ts-node -r tsconfig-paths/register src/modules/transaction/scripts/test-txn.ts`, hai script đồng thời của TV2 và TV3, `npm run typecheck` (app). Expected: tất cả sạch và đạt.
- [ ] **Step 3: Demo trên máy thật, 2 tài khoản** — chạy trọn hai luồng Tặng và Trao đổi: đăng bài, gửi yêu cầu hoặc đề xuất, chấp nhận, hủy một giao dịch (chấp nhận), hoàn thành một giao dịch (hai bên xác nhận); đặt `TXN_CONFIRM_AUTO_HOURS` nhỏ (ví dụ `0.02` giờ ≈ 1 phút) để thấy tự hoàn thành, và `TXN_ARRIVE_WAIT_MIN=1` để thấy tự hủy.
- [ ] **Step 4: Commit** — `[txn] Cập nhật tài liệu chung và hướng dẫn demo`.

---

## Self-Review (đã chạy)

- **Phủ spec:** mục 3 mục tiêu 1 → Task 1; 2, 4, 6 → Task 3, 4; 3 → Task 2; 5 → Task 4, 5; 7 → Task 1, 3, 4; 8 → Task 1, 3, 4; 9 → Task 6 đến 9; 10 → Task 1 đến 5, 10. Cron → Task 5. Biến môi trường → Task 1.
- **Nhất quán kiểu:** `TxnActions`, `loadForUpdate`, `cancelInTransaction`, `completeInTransaction`, `runExpiry`, `txnConfig` dùng cùng tên ở mọi task.
- **Chỗ spec chưa nói, plan tự quyết:** server trả `actions` và `deadlineAt` (tránh app tự tính mốc giờ sai khi đổi biến môi trường); `arrived` không gửi thông báo (không có loại phù hợp trong `NotificationType`, chỉ ghi log); sai vai trả 403, sai trạng thái trả 409.
