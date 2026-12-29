import { useSyncExternalStore } from "react";
import { type Phien, docLuaChon, docPhien } from "@/lib/lua-chon";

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

/** Chỉ nhận phần thay đổi và ghép vào giá trị mới nhất. Ghép ở component thì có thể đè lên chữ vừa nhận lại. */
const suaPhien = (moi: Partial<Phien>) => phien.dat({ ...phien.doc(), ...moi });

/** Cả hai trả null khi trang chưa đọc được bộ nhớ của máy, lúc đó dùng giá trị mặc định. */
export const useLuaChon = () => [useSyncExternalStore(luaChon.nghe, luaChon.doc, () => null), luaChon.dat] as const;
export const usePhien = () => [useSyncExternalStore(phien.nghe, phien.doc, () => null), suaPhien] as const;

/** Mạng chậm: chữ người dùng gõ vào HTML dựng sẵn trước khi React chạy thì nhận lại, không để mất. */
export function nhanChuDaGo(ten: string, chuyen: string) {
  if (!ten && !chuyen) return;
  const cu = phien.doc();
  phien.dat(docPhien(JSON.stringify({ ten: ten || cu.ten, chuyen: chuyen || cu.chuyen })));
}
