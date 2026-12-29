import { useRef, useState } from "react";
import { type LuaChon, XUNG_HO_TOI_DA, xungHoSan } from "@/lib/lua-chon";
import { NGUOI_NHAN, TEN_VUNG, hoa } from "@/lib/xung-ho";
import NhomNut from "./NhomNut";
import OChu from "./OChu";
import { useGhiKhiDoi } from "./use-ghi-khi-doi";

const NHOM = [
  { ten: "Ngoài họ hàng", nguoi: NGUOI_NHAN.filter((n) => !n.hoHang) },
  { ten: "Họ hàng", nguoi: NGUOI_NHAN.filter((n) => n.hoHang) },
];
const O_XUNG_HO = [
  { khoa: "toi", nhan: "Tôi xưng" },
  { khoa: "goi", nhan: "Gọi người nhận là" },
] as const;
export const KIEU_O =
  "min-h-12 w-full rounded-lg border-2 border-muc bg-nen px-3 text-base font-normal text-muc outline-offset-2 focus-visible:outline-3 focus-visible:outline-do";

export default function ChonNguoi({ chon, doi, nhomMo }: { chon: LuaChon; doi: (moi: LuaChon) => void; nhomMo: string[] }) {
  const { vung, nguoi } = chon;
  const san = xungHoSan(nguoi, vung);
  // Không dùng `value` cho danh sách, xem useGhiKhiDoi.
  const danhSach = useRef<HTMLSelectElement>(null);
  const [nguoiLucDau] = useState(nguoi);
  useGhiKhiDoi(nguoi, (moi) => {
    danhSach.current!.value = moi;
  });

  return (
    <>
      <NhomNut ten="vung" nhan="Giọng vùng miền" cac={TEN_VUNG} chon={vung} doi={(v) => doi({ ...chon, ...xungHoSan(nguoi, v) })} cot="grid-cols-3" />

      <div className="grid gap-1.5">
        {/* Nhãn để ngoài ô chọn, để tên ô không lẫn chữ của các lựa chọn. */}
        <label htmlFor="nguoi-nhan" className="font-bold">
          Người nhận
        </label>
        <select
          id="nguoi-nhan"
          name="nguoi"
          ref={danhSach}
          defaultValue={nguoiLucDau}
          onChange={(e) => doi({ ...chon, ...xungHoSan(e.target.value, vung) })}
          className={KIEU_O}
        >
          {NHOM.map((nhom) => (
            <optgroup key={nhom.ten} label={nhom.ten}>
              {nhom.nguoi.map((n) => (
                <option key={n.id} value={n.id} disabled={!nhomMo.includes(n.nhom)}>
                  {nhomMo.includes(n.nhom) ? n.ten : `${n.ten} (sắp có)`}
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
              <OChu
                name={khoa}
                giaTri={chon[khoa]}
                toiDa={XUNG_HO_TOI_DA}
                autoComplete="off"
                autoCapitalize="none"
                aria-describedby="goi-y-xung-ho"
                doi={(chu) => doi({ ...chon, [khoa]: chu })}
                // Bỏ trống thì điền lại theo bảng, để lời chúc không bao giờ thiếu xưng hô.
                khiRoi={(chu) => chu.trim() || san[khoa]}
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
