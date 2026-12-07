// Kích thước chung (tài liệu chuẩn chung mục 4.2)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16, // lề màn hình
  xl: 24,
  xxl: 32,
  screen: 16,
} as const;

export const radius = {
  card: 14,
  control: 12, // nút và ô nhập
  pill: 999, // chip và nhãn
} as const;

export const touch = {
  primary: 48, // chiều cao nút chính
  small: 44, // nút nhỏ và chip
} as const;

export const fontSize = {
  screenTitle: 20, // tiêu đề màn, đậm
  largeTitle: 22, // tiêu đề lớn, đậm
  body: 15,
  caption: 13, // chữ phụ
  label: 12, // nhãn, đậm
  tab: 11,
} as const;
