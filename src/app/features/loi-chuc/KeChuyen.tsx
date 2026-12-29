import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { TOI_THIEU_TU, demTu } from "@/lib/kiem-tra";
import { CAU_MOI, CHUYEN_TOI_DA, type Phien, TEN_TOI_DA, noiCauMoi } from "@/lib/lua-chon";
import { type XungHo, dien } from "@/lib/xung-ho";
import { KIEU_O } from "./ChonNguoi";
import { nhanChuDaGo } from "./use-lua-chon";

export default function KeChuyen({ phien, doi, xungHo }: { phien: Phien; doi: (moi: Phien) => void; xungHo: XungHo }) {
  const o = useRef<HTMLTextAreaElement>(null);
  const oTen = useRef<HTMLInputElement>(null);
  const { ten, chuyen } = phien;
  const soTu = demTu(chuyen);
  const du = soTu >= TOI_THIEU_TU;
  const conLai = CHUYEN_TOI_DA - chuyen.length;

  useLayoutEffect(() => nhanChuDaGo(oTen.current!.value, o.current!.value), []);

  const them = (moi: string) => {
    // Vẽ lại ngay để đưa được con trỏ về cuối trong lúc bấm, vì iPhone chỉ mở bàn phím khi đó.
    flushSync(() => doi({ ...phien, chuyen: moi }));
    o.current!.focus();
    o.current!.setSelectionRange(moi.length, moi.length);
    o.current!.scrollTop = o.current!.scrollHeight;
  };

  return (
    <>
      <label className="grid gap-1.5 font-bold">
        <span>
          Tên người nhận <span className="font-normal">(không bắt buộc)</span>
        </span>
        <input
          name="ten"
          ref={oTen}
          value={ten}
          maxLength={TEN_TOI_DA}
          autoComplete="off"
          aria-describedby="nhac-ten"
          onChange={(e) => doi({ ...phien, ten: e.target.value.slice(0, TEN_TOI_DA) })}
          className={KIEU_O}
        />
        <span id="nhac-ten" className="text-sm font-normal text-mo">
          Tên chỉ nằm trên máy bạn, không gửi cho AI.
        </span>
      </label>

      <div className="grid gap-2">
        <label htmlFor="chuyen" className="font-bold">
          Kể một chuyện về người này
        </label>
        <textarea
          id="chuyen"
          name="chuyen"
          ref={o}
          rows={5}
          value={chuyen}
          maxLength={CHUYEN_TOI_DA}
          aria-describedby="nhac-chuyen dem-tu"
          onChange={(e) => doi({ ...phien, chuyen: e.target.value.slice(0, CHUYEN_TOI_DA) })}
          className={`${KIEU_O} resize-y py-2.5`}
        />
        <p id="nhac-chuyen" className="text-sm text-mo">
          Đừng ghi tên thật, số điện thoại hay chuyện quá riêng.
        </p>
        <p id="dem-tu" className="font-bold">
          {du ? `${soTu} từ, đủ rồi` : `${soTu}/${TOI_THIEU_TU} từ, cần thêm ${TOI_THIEU_TU - soTu}`}
          {conLai <= 50 && (conLai ? `. Còn ${conLai} ký tự` : ". Hết chỗ rồi")}
        </p>
        {/* Trình đọc màn hình chỉ báo một lần khi vừa đủ, không đọc lại sau từng chữ. */}
        <p role="status" className="sr-only">
          {du && "Đủ từ rồi, bấm Viết lời chúc được."}
        </p>
        <div role="group" aria-label="Câu mồi" className="flex flex-wrap gap-2">
          {CAU_MOI.map((mau) => {
            const moi = noiCauMoi(chuyen, mau, xungHo);
            return (
              <button
                key={mau}
                type="button"
                disabled={moi === null}
                onClick={() => moi !== null && them(moi)}
                className="min-h-11 rounded-lg border-2 border-ke px-3 text-left text-sm wrap-anywhere outline-offset-2 focus-visible:outline-3 focus-visible:outline-do disabled:opacity-50"
              >
                {dien(mau, xungHo)}…
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
