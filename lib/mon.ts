export type MonHoc = "Toán" | "Ngữ văn" | "Tiếng Anh" | "KHTN" | "Vật lý" | "Hóa học";

// Quy ước đặt tên lớp ở ERP: <khối><ký hiệu><số>. Toán dùng ký hiệu hệ (S/A/B/C/T),
// môn khác dùng ký hiệu môn: K=KHTN, E=Tiếng Anh, V=Ngữ văn, L=Vật lý, H=Hóa học
// (7K1, 8E1, 8V1, 10L1, 10H1). Ký hiệu lạ → coi là Toán. Không có cột môn trong DB web.
const KY_HIEU_MON: Record<string, MonHoc> = { K: "KHTN", E: "Tiếng Anh", V: "Ngữ văn", L: "Vật lý", H: "Hóa học" };
export function monTheoTenLop(tenLop: string): MonHoc {
  const kyHieu = tenLop.match(/^\d+([A-Z])/)?.[1] ?? "";
  return KY_HIEU_MON[kyHieu] ?? "Toán";
}

// Thứ tự môn trên bộ lọc + trong danh sách (Thùy 13/12: Toán · KHTN · Văn · Anh).
export const MON_ORDER: Record<MonHoc, number> = { "Toán": 0, "KHTN": 1, "Ngữ văn": 2, "Tiếng Anh": 3, "Vật lý": 4, "Hóa học": 5 };

// Tên ngắn cho nút lọc môn.
export const TEN_NGAN_MON: Record<MonHoc, string> = {
  "Toán": "Toán",
  "KHTN": "KHTN",
  "Ngữ văn": "Văn",
  "Tiếng Anh": "Anh",
  "Vật lý": "Lý",
  "Hóa học": "Hóa",
};
