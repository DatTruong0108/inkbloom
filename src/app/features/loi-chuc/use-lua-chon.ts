import { useSyncExternalStore } from "react";
import { LUA_CHON_MAC_DINH, type LuaChon, docLuaChon } from "@/lib/lua-chon";

export const KHOA_LUA_CHON = "lua-chon";

let hienTai: LuaChon | null = null;
const nguoiNghe = new Set<() => void>();
const nghe = (f: () => void) => {
  nguoiNghe.add(f);
  return () => nguoiNghe.delete(f);
};
const doc = () => {
  if (!hienTai) {
    try {
      hienTai = docLuaChon(localStorage.getItem(KHOA_LUA_CHON));
    } catch {
      hienTai = LUA_CHON_MAC_DINH; // bộ nhớ bị chặn
    }
  }
  return hienTai;
};
const dat = (moi: LuaChon) => {
  hienTai = moi;
  try {
    localStorage.setItem(KHOA_LUA_CHON, JSON.stringify(moi));
  } catch {
    // Bộ nhớ bị chặn thì lựa chọn vẫn dùng được tới khi đóng trang.
  }
  nguoiNghe.forEach((f) => f());
};

/** Trả null khi trang chưa đọc được bộ nhớ của máy, lúc đó dùng LUA_CHON_MAC_DINH. */
export function useLuaChon() {
  return [useSyncExternalStore(nghe, doc, () => null), dat] as const;
}
