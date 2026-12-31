"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { coNguoiMat } from "@/lib/do-nang";
import { TOI_THIEU_TU, demTu } from "@/lib/kiem-tra";
import { LUA_CHON_MAC_DINH, type LuaChon, type Phien, PHIEN_MAC_DINH, veNhomMo, xungHoSan } from "@/lib/lua-chon";
import { boTranh, coTrongTranh, cumTranh, dinhTranh, themTranh } from "@/lib/tach-cum";
import { cacDangTen, giauTen, giauTenTrongXungHo, thayTen } from "@/lib/ten-nguoi";
import { NGUOI_NHAN, type XungHo } from "@/lib/xung-ho";
import LoiNhan from "../../components/LoiNhan";
import ChonGiong from "./ChonGiong";
import ChonNguoi from "./ChonNguoi";
import CumTranh from "./CumTranh";
import KeChuyen from "./KeChuyen";
import KetQua from "./KetQua";
import { docMaMoi } from "./ma-moi";
import { useCauSan } from "./use-cau-san";
import { useChuyenNang } from "./use-chuyen-nang";
import { useLoiChuc } from "./use-loi-chuc";
import { KHOA_LUA_CHON, KHOA_PHIEN, nhanBieuMau, useLuaChon, useCumTranh, usePhien, useTungBaoNang } from "./use-lua-chon";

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
  const { chuyen } = phien;
  // Chuyện nhắc người mới mất thì chỉ lấy câu ấm áp, không đùa. Không nói gì với người dùng về việc này.
  const nguoiMat = useMemo(() => coNguoiMat(chuyen), [chuyen]);
  const [tungBaoNang, datTungBaoNang] = useTungBaoNang();
  const chiAmAp = nguoiMat || tungBaoNang;
  const kieuSan = chiAmAp ? ({ the: "van-xuoi", giong: "am-ap" } as const) : { the, giong };
  const { bam, an, mau, ...conLai } = useCauSan({ nguoi, nhom: NGUOI_NHAN.find((n) => n.id === nguoi)!.nhom, ...kieuSan, sanSang: daNap });

  const [tranh, datTranh] = useCumTranh();
  const { ten } = phien;
  // Câu viết sẵn không có tên, nên so bằng chữ thật. Tên che nhầm như “bình {ten}” cũng nhờ vậy mà khớp lại.
  const dangTen = cacDangTen(ten);
  const hienTen = (t: string) => (dangTen.length ? dangTen.map((d) => t.replaceAll("{ten}", d)) : [t]);
  const bamSan = () => bam({ xungHo, tranh: tranh.flatMap(hienTen) });
  const gach = {
    daGach: (cum: string) => coTrongTranh(tranh, cumTranh(cum, ten)),
    doi: (cum: string) => {
      const c = cumTranh(cum, ten);
      datTranh(coTrongTranh(tranh, c) ? boTranh(tranh, c) : themTranh(tranh, c));
    },
  };

  const { viet, dung, boKetQua, chuyenNang: chuyenAiBaoNang, ...ai } = useLoiChuc([nguoi, giong, the].join("|"), bamSan);
  const cauSan = { ...conLai, mau: (chiAmAp || ai.chiAmAp) && mau ? mau.filter((c) => c.giong === "am-ap") : mau };
  const [xungHoLucViet, datXungHoLucViet] = useState<XungHo>(xungHo);

  const { nang, hienLoiNhan, hienNgay } = useChuyenNang(chuyen);
  const coLoiNhan = hienLoiNhan || chuyenAiBaoNang !== null;
  const loiNhan = useRef<HTMLDivElement>(null);
  // Vừa thành chuyện nặng thì bỏ lượt AI đang viết.
  useEffect(() => {
    if (nang) dung();
  }, [nang, dung]);
  // AI báo nặng khi người dùng đang nhìn xuống chỗ chờ, nên phải đưa họ lên lời nhắn.
  const daDuaToi = useRef<string | null>(null);
  useEffect(() => {
    if (chuyenAiBaoNang !== null && chuyenAiBaoNang !== daDuaToi.current) loiNhan.current!.focus();
    daDuaToi.current = chuyenAiBaoNang;
    if (chuyenAiBaoNang !== null) datTungBaoNang(true);
  }, [chuyenAiBaoNang, datTungBaoNang]);
  // Bấm xong mà người dùng quay lại sửa ô chữ thì thẻ hiện ra không được kéo con trỏ đi.
  const dangSua = useRef(false);
  const ghiDangSua = () => {
    dangSua.current = true;
  };

  const duTu = demTu(chuyen) >= TOI_THIEU_TU;
  const bamViet = () => {
    dangSua.current = false;
    // Điện thoại không tự đóng bàn phím khi chạm nút, mà bàn phím thì che chỗ kết quả hiện ra.
    const o = document.activeElement;
    if (o instanceof HTMLElement && o.matches("input, textarea")) o.blur();
    if (nang || chuyen === chuyenAiBaoNang) {
      if (nang) flushSync(hienNgay);
      loiNhan.current!.focus();
      return;
    }
    if (ai.dangViet) return;
    const ma = docMaMoi();
    // Thơ do AI viết có ở G1-25. Không có mã mời thì server cũng từ chối, khỏi gọi.
    if (the !== "van-xuoi" || !ma) {
      boKetQua();
      bamSan();
      return;
    }
    an();
    datXungHoLucViet(xungHo);
    // Cụm gạch từ trước có thể chứa tên vừa điền, nên che lại lần nữa.
    const tranhGui = tranh.map((t) => cumTranh(t, ten)).filter(Boolean);
    // Tên “An” biến cụm “bình an” thành “bình {ten}”, server không so ra được, nên máy này phải so lại bằng chữ thật.
    const tranhCoTen = tranhGui.filter((t) => t.includes("{ten}")).flatMap(hienTen);
    // Gửi giọng của kieuSan: tên “Năm” làm “mất năm ngoái” thành “mất {ten} ngoái”, server không còn nhận ra chuyện có người mất.
    void viet(
      {
        ma,
        nguoi,
        vung,
        toi: xungHo.toi,
        goi: giauTenTrongXungHo(xungHo.goi, ten, san.goi),
        giong: kieuSan.giong,
        the,
        chuyen: giauTen(chuyen, ten),
        tranh: tranhGui,
      },
      chuyen,
      (chu) => !dinhTranh(thayTen(chu, ten, xungHo), tranhCoTen),
    );
  };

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
        onFocus={ghiDangSua}
        onInput={ghiDangSua}
        onSubmit={(e) => {
          e.preventDefault();
          bamViet();
        }}
        className="mx-auto grid max-w-2xl gap-6 px-5 py-6 in-data-cho-nap:invisible"
      >
        <ChonNguoi chon={chon} doi={doiChon} nhomMo={nhomMo} />
        <KeChuyen phien={phien} doi={doiPhien} xungHo={chon} />
        {/* Vùng này luôn có sẵn, để trình đọc màn hình đọc lời nhắn khi nó hiện ra. */}
        <div role="status" ref={loiNhan} tabIndex={-1} className="scroll-my-24 outline-none empty:absolute">
          {coLoiNhan && <LoiNhan />}
        </div>
        <ChonGiong chon={chon} doi={doiChon} />
        <button
          type="submit"
          disabled={!duTu}
          aria-disabled={ai.dangViet || undefined}
          aria-describedby="dem-tu"
          className="min-h-12 rounded-lg bg-dieu px-5 text-lg font-bold text-tren-dieu outline-offset-2 focus-visible:outline-3 focus-visible:outline-do disabled:bg-ke disabled:text-mo"
        >
          {ai.dangViet ? "Đang viết…" : "Viết lời chúc"}
        </button>
      </form>
      <KetQua
        {...ai}
        dangSua={dangSua}
        giau={nang || chuyenAiBaoNang !== null}
        san={cauSan}
        kieu={{ the, giong: kieuSan.giong }}
        xungHo={xungHo}
        ten={ten}
        xungHoLucViet={xungHoLucViet}
        nguoi={nguoi}
        gach={gach}
        vietLai={duTu ? bamViet : null}
      />
      <CumTranh tranh={tranh} dat={datTranh} ten={ten} />
    </>
  );
}
