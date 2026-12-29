"use client";

import { useLayoutEffect, useRef } from "react";
import { TOI_THIEU_TU, demTu } from "@/lib/kiem-tra";
import { LUA_CHON_MAC_DINH, type LuaChon, type Phien, PHIEN_MAC_DINH, veNhomMo, xungHoSan } from "@/lib/lua-chon";
import { NGUOI_NHAN } from "@/lib/xung-ho";
import ChonGiong from "./ChonGiong";
import ChonNguoi from "./ChonNguoi";
import KeChuyen from "./KeChuyen";
import KetQua from "./KetQua";
import { useCauSan } from "./use-cau-san";
import { KHOA_LUA_CHON, KHOA_PHIEN, nhanBieuMau, useLuaChon, usePhien } from "./use-lua-chon";

// HTML dựng sẵn chỉ có giá trị mặc định. Máy đã nhớ lựa chọn khác thì giấu các ô tới khi nạp xong, để không nhấp nháy.
// Sau 3 giây thì hiện lại, phòng khi JavaScript của trang tải hỏng.
const GIAU_TRUOC = `try {
  if (localStorage.getItem("${KHOA_LUA_CHON}") || sessionStorage.getItem("${KHOA_PHIEN}")) {
    const h = document.documentElement;
    h.dataset.choNap = "";
    setTimeout(() => delete h.dataset.choNap, 3000);
  }
} catch {
  // Bộ nhớ bị chặn thì không có gì để nhớ, nên cũng không cần giấu.
}`;

export default function BieuMau({ nhomMo }: { nhomMo: string[] }) {
  const [chonNho, datChon] = useLuaChon();
  const [phienNho, datPhien] = usePhien();
  const chonCu = chonNho ?? LUA_CHON_MAC_DINH;
  // Chỉ tính lúc hiện, không ghi đè lên máy, để nhóm mở lại thì lựa chọn cũ trở về.
  const chon = veNhomMo(chonCu, nhomMo);
  const phienCu = phienNho ?? PHIEN_MAC_DINH;
  const daThayNguoi = chon.nguoi !== chonCu.nguoi;
  const phien = daThayNguoi ? { ...phienCu, ten: "" } : phienCu;
  const daNap = chonNho !== null && phienNho !== null;

  const { vung, nguoi, the, giong } = chon;
  const san = xungHoSan(nguoi, vung);
  // Đang gõ dở mà ô còn trống thì tạm dùng cách gọi trong bảng.
  const xungHo = { vung, toi: chon.toi.trim() || san.toi, goi: chon.goi.trim() || san.goi };
  const { bam, ...ketQua } = useCauSan({ nguoi, nhom: NGUOI_NHAN.find((n) => n.id === nguoi)!.nhom, the, giong, sanSang: daNap });

  const doiChon = (moi: LuaChon) => {
    datChon(moi);
    // Tên thuộc về người cũ, để lại thì dễ lọt vào lời chúc cho người khác.
    if (moi.nguoi !== chonCu.nguoi) datPhien({ ten: "" });
  };
  const doiPhien = (moi: Partial<Phien>) => {
    if (daThayNguoi) doiChon(chon); // bắt đầu viết cho người mới thì mới ghi người đó xuống máy
    datPhien(moi);
  };

  // Chỉ nhận một lần, lúc React nhận HTML dựng sẵn. Lúc đó chon đúng là lựa chọn HTML đã vẽ.
  // Quay lại từ tab khác thì effect chạy lại, khi đó dungSan đã cũ nên không được nhận nữa.
  const form = useRef<HTMLFormElement>(null);
  const dungSan = useRef<LuaChon | null>(chon);
  useLayoutEffect(() => {
    if (!dungSan.current) return;
    // Ô xưng hô bị xóa trắng rồi rời đi thì điền lại, giống lúc rời ô khi React đã chạy.
    for (const ten of ["toi", "goi"] as const) {
      const o = form.current!.querySelector<HTMLInputElement>(`input[name="${ten}"]`)!;
      if (!o.value.trim() && o !== document.activeElement) o.value = dungSan.current[ten];
    }
    nhanBieuMau(new FormData(form.current!), dungSan.current);
    dungSan.current = null;
  }, []);

  useLayoutEffect(() => {
    if (daNap) delete document.documentElement.dataset.choNap;
  }, [daNap]);

  return (
    <>
      {/* Chỉ chạy lúc trình duyệt đọc HTML. Khi chuyển tab, React vẽ lại thẻ này thì đổi kiểu để React không cảnh báo. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: GIAU_TRUOC }}
      />
      <form
        ref={form}
        aria-label="Viết lời chúc"
        onSubmit={(e) => {
          e.preventDefault();
          bam(xungHo);
        }}
        className="mx-auto grid max-w-2xl gap-6 px-5 py-6 in-data-cho-nap:invisible"
      >
        <ChonNguoi chon={chon} doi={doiChon} nhomMo={nhomMo} />
        <KeChuyen phien={phien} doi={doiPhien} xungHo={chon} />
        <ChonGiong chon={chon} doi={doiChon} />
        <button
          type="submit"
          disabled={demTu(phien.chuyen) < TOI_THIEU_TU}
          aria-describedby="dem-tu"
          className="min-h-12 rounded-lg bg-dieu px-5 text-lg font-bold text-tren-dieu outline-offset-2 focus-visible:outline-3 focus-visible:outline-do disabled:bg-ke disabled:text-mo"
        >
          Viết lời chúc
        </button>
      </form>
      <KetQua {...ketQua} kieu={{ the, giong }} xungHo={xungHo} />
    </>
  );
}
