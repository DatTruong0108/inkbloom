import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LUA_CHON_MAC_DINH, type LuaChon, type Phien, xungHoSan } from "@/lib/lua-chon";

const kho = new Map<string, string>();
beforeEach(() => {
  for (const ten of ["localStorage", "sessionStorage"])
    vi.stubGlobal(ten, { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => kho.set(k, v) });
});
afterEach(() => {
  kho.clear();
  vi.unstubAllGlobals();
});

/** Máy đang nhớ `nho`, HTML dựng sẵn vẽ mặc định, và trong các ô đang có thêm `o`. Trả về những gì máy nhớ sau đó. */
async function nhan(nho: LuaChon, o: Partial<LuaChon & Phien>, dungSan = LUA_CHON_MAC_DINH) {
  vi.resetModules(); // mỗi lần gọi là một lần mở trang mới
  kho.set("lua-chon", JSON.stringify(nho));
  const { nhanBieuMau } = await import("./use-lua-chon");
  const form = new FormData();
  for (const [k, v] of Object.entries({ ...dungSan, ...o })) form.set(k, v);
  nhanBieuMau(form, dungSan);
  return JSON.parse(kho.get("lua-chon")!) as LuaChon;
}
const baMa: LuaChon = { vung: "nam", nguoi: "bo-me", toi: "con", goi: "má Hai", giong: "xua", the: "van-xuoi" };

test("trình duyệt tự trả lại ô chọn mà không trả ô xưng hô thì giữ xưng hô đã sửa tay", async () => {
  expect(await nhan(baMa, { nguoi: "bo-me", giong: "xua" })).toEqual(baMa);
  expect(await nhan({ ...baMa, vung: "bac" }, { nguoi: "bo-me", vung: "bac" })).toEqual({ ...baMa, vung: "bac" });
});
test("đổi sang người hoặc vùng khác với đang nhớ thì xưng hô theo bảng", async () => {
  expect(await nhan(baMa, { nguoi: "chi-cua-bo" })).toEqual({ ...baMa, nguoi: "chi-cua-bo", toi: "con", goi: "cô" });
  expect(await nhan(baMa, { nguoi: "bo-me", vung: "bac" })).toEqual({ ...baMa, vung: "bac", toi: "con", goi: "bố mẹ" });
});
test("không đổi gì thì không ghi đè lên máy", async () => {
  expect(await nhan(baMa, {})).toEqual(baMa);
});

const phien = () => JSON.parse(kho.get("chuyen-dang-ke")!) as Phien;
const nhoPhien = () => kho.set("chuyen-dang-ke", JSON.stringify({ ten: "Lan", chuyen: "Má nấu bún" }));

test("chọn sớm người khác thì xóa tên cũ, giữ chuyện. Đã gõ tên mới thì lấy tên mới", async () => {
  nhoPhien();
  await nhan(baMa, { nguoi: "dong-nghiep" });
  expect(phien()).toEqual({ ten: "", chuyen: "Má nấu bún" });
  nhoPhien();
  await nhan(baMa, { nguoi: "dong-nghiep", ten: "Hoa" });
  expect(phien()).toEqual({ ten: "Hoa", chuyen: "Má nấu bún" });
});
test("cùng một người thì giữ tên cũ", async () => {
  nhoPhien();
  await nhan(baMa, { nguoi: "bo-me", chuyen: "Má trồng hoa" });
  expect(phien()).toEqual({ ten: "Lan", chuyen: "Má trồng hoa" });
});
test("sửa xưng hô hoặc gõ tên sớm là viết cho người đang hiện, không phải người máy đang nhớ", async () => {
  nhoPhien();
  expect(await nhan(baMa, { goi: "chị" })).toEqual({ ...baMa, nguoi: "sep", toi: "em", goi: "chị" });
  expect(phien().ten).toBe("");
  expect(await nhan(baMa, { ten: "Hoa" })).toEqual({ ...baMa, nguoi: "sep", toi: "em", goi: "anh" });
  expect(phien().ten).toBe("Hoa");
  // Nhóm Sếp bị khóa nên HTML vẽ Đồng nghiệp.
  const dongNghiep = { ...LUA_CHON_MAC_DINH, ...xungHoSan("dong-nghiep", "nam") };
  expect(await nhan({ ...baMa, nguoi: "sep" }, { goi: "chị" }, dongNghiep)).toEqual({ ...baMa, nguoi: "dong-nghiep", toi: "mình", goi: "chị" });
});
