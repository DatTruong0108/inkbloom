import { useSyncExternalStore } from "react";
import { docTranh } from "@/lib/tach-cum";
import { type LuaChon, type Phien, docLuaChon, docPhien } from "@/lib/lua-chon";

/** Giá trị nhớ trên máy. Bộ nhớ bị chặn thì vẫn dùng được tới khi đóng trang. */
function taoBoNho<T>(khoa: string, lay: () => Storage, kiem: (chuoi: string | null) => T) {
  let hienTai: T | null = null;
  const nguoiNghe = new Set<() => void>();
  const nghe = (f: () => void) => {
    nguoiNghe.add(f);
    return () => nguoiNghe.delete(f);
  };
  const doc = () => {
    if (hienTai === null) {
      try {
        hienTai = kiem(lay().getItem(khoa));
      } catch {
        hienTai = kiem(null);
      }
    }
    return hienTai;
  };
  const dat = (moi: T) => {
    hienTai = moi;
    try {
      lay().setItem(khoa, JSON.stringify(moi));
    } catch {
      // Không lưu được thì thôi, giá trị vẫn còn trong hienTai.
    }
    nguoiNghe.forEach((f) => f());
  };
  return { nghe, doc, dat };
}

export const KHOA_LUA_CHON = "lua-chon";
export const KHOA_PHIEN = "chuyen-dang-ke";
const luaChon = taoBoNho(KHOA_LUA_CHON, () => localStorage, docLuaChon);
const phien = taoBoNho(KHOA_PHIEN, () => sessionStorage, docPhien);
// Chỉ nhớ có hay không, không nhớ chuyện gì. Đóng trang là quên.
const tungBaoNang = taoBoNho(
  "tung-bao-nang",
  () => sessionStorage,
  (chuoi) => chuoi === "true",
);

/** Chỉ nhận phần thay đổi và ghép vào giá trị mới nhất. Ghép ở component thì có thể đè lên chữ vừa nhận lại. */
const suaPhien = (moi: Partial<Phien>) => phien.dat({ ...phien.doc(), ...moi });

/** Cả hai trả null khi trang chưa đọc được bộ nhớ của máy, lúc đó dùng giá trị mặc định. */
export const useLuaChon = () => [useSyncExternalStore(luaChon.nghe, luaChon.doc, () => null), luaChon.dat] as const;
const cumTranh = taoBoNho("cum-tranh", () => localStorage, docTranh);
const CHUA_CO: string[] = [];
/** Cụm đã gạch, nhớ lâu dài và dùng chung cho mọi người nhận (D-52). */
export const useCumTranh = () => [useSyncExternalStore(cumTranh.nghe, cumTranh.doc, () => CHUA_CO), cumTranh.dat] as const;

/** AI từng báo chuyện nặng trong phiên này. Từ đó tới khi đóng trang chỉ đưa câu ấm áp, dù chuyện đã sửa. */
export const useTungBaoNang = () => [useSyncExternalStore(tungBaoNang.nghe, tungBaoNang.doc, () => false), tungBaoNang.dat] as const;
export const usePhien = () => [useSyncExternalStore(phien.nghe, phien.doc, () => null), suaPhien] as const;

/**
 * Mạng chậm: những gì người dùng chọn hoặc gõ vào HTML dựng sẵn trước khi React chạy thì nhận lại, không để mất.
 * `dungSan` là lựa chọn mà HTML đã vẽ, để biết ô nào đã bị đổi.
 */
export function nhanBieuMau(o: FormData, dungSan: LuaChon) {
  const lay = (ten: string) => String(o.get(ten) ?? "");
  const [ten, chuyen] = [lay("ten"), lay("chuyen")];
  const doi: Partial<Record<keyof LuaChon, string>> = Object.fromEntries(
    (Object.keys(dungSan) as (keyof LuaChon)[]).filter((k) => o.has(k) && lay(k) !== dungSan[k]).map((k) => [k, lay(k)]),
  );
  if (!ten && !chuyen && !Object.keys(doi).length) return;

  // Trình duyệt có thể tự trả lại ô chọn mà bỏ ô tên và hai ô xưng hô. Vậy ba ô này có chữ là người dùng vừa gõ,
  // và họ đang viết cho người hiện trên màn hình, không phải người máy đang nhớ.
  const cu = luaChon.doc();
  const vuaGo = Boolean(ten || doi.toi || doi.goi) && !doi.nguoi;
  const moi = { ...cu, ...(vuaGo && { nguoi: dungSan.nguoi, vung: dungSan.vung }), ...doi };
  const doiNguoi = moi.nguoi !== cu.nguoi;
  // Khác người hoặc vùng thật thì xưng hô điền lại theo bảng, trừ ô đã sửa tay. docLuaChon kiểm lại mọi giá trị.
  const theoBang = doiNguoi || moi.vung !== cu.vung;
  luaChon.dat(docLuaChon(JSON.stringify(theoBang ? { ...moi, toi: doi.toi, goi: doi.goi } : moi)));
  const phienCu = phien.doc();
  phien.dat(docPhien(JSON.stringify({ ten: ten || (doiNguoi ? "" : phienCu.ten), chuyen: chuyen || phienCu.chuyen })));
}
