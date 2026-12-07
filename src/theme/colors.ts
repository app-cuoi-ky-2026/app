// Bảng màu chung lấy từ mock UI (tài liệu chuẩn chung mục 4.1). Không ghi cứng mã màu trong màn hình.
export const colors = {
  background: '#F6F7F4',
  surface: '#FFFFFF',
  primary: '#1F7A5A',
  onPrimary: '#FFFFFF',
  text: '#1B211E',
  textMuted: '#5B6460',
  border: '#DDE2DE',
  borderStrong: '#6B746F',
  placeholder: '#E4E7E4',
  overlay: 'rgba(27, 33, 30, 0.55)',

  tagGiftBg: '#DDF1E8',
  tagGiftText: '#11573F',
  tagTradeBg: '#FDE9D3',
  tagTradeText: '#8A3B05',
  tagPendingBg: '#FFF1C2',
  tagPendingText: '#5E4300',
  tagDangerBg: '#F7DCDC',
  tagDangerText: '#8A1C1C',
} as const;

export type ColorName = keyof typeof colors;
