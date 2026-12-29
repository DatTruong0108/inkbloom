import { type LuaChon, XUNG_HO_TOI_DA, luaChonMoi } from "@/lib/lua-chon";
import { NGUOI_NHAN, TEN_VUNG, VUNG, hoa } from "@/lib/xung-ho";

const NHOM = [
  { ten: "Ngoài họ hàng", nguoi: NGUOI_NHAN.filter((n) => !n.hoHang) },
  { ten: "Họ hàng", nguoi: NGUOI_NHAN.filter((n) => n.hoHang) },
];
const O_XUNG_HO = [
  { khoa: "toi", nhan: "Tôi xưng" },
  { khoa: "goi", nhan: "Gọi người nhận là" },
] as const;
const KIEU_O =
  "min-h-12 w-full rounded-lg border-2 border-muc bg-nen px-3 text-base font-normal text-muc outline-offset-2 focus-visible:outline-3 focus-visible:outline-do";

export default function ChonNguoi({ chon, doi }: { chon: LuaChon; doi: (moi: LuaChon) => void }) {
  const { vung, nguoi } = chon;
  const san = luaChonMoi(nguoi, vung);
  return (
    <>
      <fieldset>
        <legend className="mb-1.5 font-bold">Giọng vùng miền</legend>
        <div className="flex gap-2">
          {VUNG.map((v) => (
            <label
              key={v}
              className="relative flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-lg border-2 border-muc font-bold outline-offset-2 has-checked:border-dieu has-checked:bg-dieu has-checked:text-tren-dieu has-focus-visible:outline-3 has-focus-visible:outline-do"
            >
              <input
                type="radio"
                name="vung"
                value={v}
                checked={v === vung}
                onChange={() => doi(luaChonMoi(nguoi, v))}
                className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
              />
              {TEN_VUNG[v]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-1.5">
        {/* Nhãn để ngoài ô chọn, để tên ô không lẫn chữ của các lựa chọn. */}
        <label htmlFor="nguoi-nhan" className="font-bold">
          Người nhận
        </label>
        <select id="nguoi-nhan" name="nguoi" value={nguoi} onChange={(e) => doi(luaChonMoi(e.target.value, vung))} className={KIEU_O}>
          {NHOM.map((nhom) => (
            <optgroup key={nhom.ten} label={nhom.ten}>
              {nhom.nguoi.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.ten}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <div className="grid grid-cols-2 gap-3">
          {O_XUNG_HO.map(({ khoa, nhan }) => (
            <label key={khoa} className="grid content-end gap-1.5 font-bold">
              {nhan}
              <input
                name={khoa}
                value={chon[khoa]}
                maxLength={XUNG_HO_TOI_DA}
                autoComplete="off"
                autoCapitalize="none"
                aria-describedby="goi-y-xung-ho"
                onChange={(e) => doi({ ...chon, [khoa]: e.target.value })}
                // Bỏ trống thì điền lại theo bảng, để lời chúc không bao giờ thiếu xưng hô.
                onBlur={(e) => doi({ ...chon, [khoa]: e.target.value.trim() || san[khoa] })}
                className={KIEU_O}
              />
            </label>
          ))}
        </div>
        <p id="goi-y-xung-ho" className="text-sm text-mo">
          Hai ô này sửa tay được, ví dụ “cô Ba” hay “cậu Tư”. App nhớ lại cho lần sau.
        </p>
      </div>

      <p className="font-tua text-2xl leading-snug font-extrabold text-balance wrap-anywhere text-do" data-testid="xem-truoc">
        “{hoa(chon.toi.trim()) || "…"} chúc {chon.goi.trim() || "…"} năm mới bình an!”
      </p>
    </>
  );
}
