import { useEffect, useReducer, useState } from "react";
import { type KieuCau, type MauCau, chonBa, xepMau } from "@/lib/chon-cau-san";
import { dinhTranh } from "@/lib/tach-cum";
import { type XungHo, dien } from "@/lib/xung-ho";

const CHO_TOI_DA = 10_000;
const NHO_DA_THAY = 100;

/** Những gì chốt lại lúc bấm. Gạch thêm cụm sau đó thì thẻ đang hiện không được biến mất. */
type LucBam = { xungHo: XungHo; tranh: string[] };
type TrangThai = {
  khoa: string;
  /** Mọi mẫu đã lấy về cho lựa chọn này. */
  mau: MauCau[];
  daVe: boolean;
  hong: boolean;
  daThay: string[];
  /** Đã bấm nhưng mẫu chưa về. */
  cho: LucBam | null;
  /** Mẫu đang hiện, xếp sẵn. Thẻ là 3 câu đầu dùng được, nên sửa xưng hô thì thẻ tự đổi theo. */
  hien: MauCau[] | null;
  soLanHien: number;
};
type ViecLam =
  | { loai: "doi"; khoa: string }
  | { loai: "an" }
  | ({ khoa: string; kieu: KieuCau } & ({ loai: "ve"; mau: MauCau[] } | { loai: "hong" } | ({ loai: "bam" } & LucBam)));

const moi = (khoa: string): TrangThai => ({ khoa, mau: [], daVe: false, hong: false, daThay: [], cho: null, hien: null, soLanHien: 0 });

function hienThe(s: TrangThai, kieu: KieuCau, { xungHo, tranh }: LucBam): TrangThai {
  // Sửa xưng hô có thể đã đổi thẻ thơ sang câu khác, nên câu đang hiện cũng tính là đã thấy.
  const dangHien = s.hien ? chonBa(s.hien, xungHo).map((c) => c.id) : [];
  const daThay = [...new Set([...s.daThay, ...dangHien])];
  // Câu nào cũng dính cụm đang tránh thì vẫn đưa, còn hơn màn hình trống.
  const khongDinh = s.mau.filter((c) => !dinhTranh(dien(c.chu, xungHo), tranh));
  const hien = xepMau(chonBa(khongDinh, xungHo).length ? khongDinh : s.mau, daThay, kieu);
  const ba = chonBa(hien, xungHo).map((c) => c.id);
  // Phải dùng lại câu cũ nghĩa là đã hết câu mới, nên bắt đầu vòng khác.
  const quayVong = ba.some((id) => daThay.includes(id));
  return { ...s, hien, cho: null, daThay: quayVong ? ba : [...daThay, ...ba].slice(-NHO_DA_THAY), soLanHien: s.soLanHien + 1 };
}

function chuyen(s: TrangThai, v: ViecLam): TrangThai {
  if (v.loai === "doi") return moi(v.khoa);
  if (v.loai === "an") return s.hien || s.cho ? { ...s, hien: null, cho: null } : s;
  if (v.khoa !== s.khoa) return s; // chuyện của lựa chọn cũ
  if (v.loai === "hong") return { ...s, hong: true };
  if (v.loai === "bam") return s.daVe ? hienThe(s, v.kieu, v) : { ...s, cho: { xungHo: v.xungHo, tranh: v.tranh }, hong: false };
  const coRoi = new Set(s.mau.map((c) => c.id));
  const sau = { ...s, daVe: true, hong: false, mau: [...s.mau, ...v.mau.filter((c) => !coRoi.has(c.id))] };
  return s.cho ? hienThe(sau, v.kieu, s.cho) : sau;
}

/** Lấy sẵn câu viết sẵn mỗi khi đổi lựa chọn, để bấm là có ngay, kể cả lúc mất mạng. */
export function useCauSan({ nguoi, nhom, the, giong, sanSang }: KieuCau & { nguoi: string; nhom: string; sanSang: boolean }) {
  const khoa = [nguoi, nhom, the, giong].join("|");
  const [s, gui] = useReducer(chuyen, khoa, moi);
  const [lanThu, setLanThu] = useState(0);
  // Xóa thẻ cũ ngay khi đổi lựa chọn, để đổi qua rồi đổi lại thật nhanh cũng không làm thẻ cũ bật lên.
  if (s.khoa !== khoa) gui({ loai: "doi", khoa });
  const bo = s.daThay.join(",");

  useEffect(() => {
    if (!sanSang) return;
    const huy = new AbortController();
    const viec = { khoa, kieu: { the, giong } };
    const hen = setTimeout(() => {
      huy.abort();
      gui({ ...viec, loai: "hong" });
    }, CHO_TOI_DA);
    fetch(`/api/cau-san?${new URLSearchParams({ nhom, the, giong, ...(bo && { bo }) })}`, { signal: huy.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ mau: MauCau[] }>) : Promise.reject(new Error(`mã ${r.status}`))))
      // Đã đổi lựa chọn thì bỏ phản hồi cũ.
      .then(({ mau }) => huy.signal.aborted || gui({ ...viec, loai: "ve", mau }))
      .catch(() => huy.signal.aborted || gui({ ...viec, loai: "hong" }))
      .finally(() => clearTimeout(hen));
    return () => {
      clearTimeout(hen);
      huy.abort();
    };
  }, [khoa, nhom, the, giong, bo, lanThu, sanSang]);

  const bam = (luc: LucBam) => {
    if (s.hong) setLanThu((n) => n + 1);
    gui({ khoa, kieu: { the, giong }, loai: "bam", ...luc });
  };
  /** Cất thẻ đang hiện để chờ AI viết. Câu đã thấy vẫn được nhớ. */
  const an = () => gui({ loai: "an" });
  return { an, mau: s.hien, soLanHien: s.soLanHien, dangCho: s.cho !== null && !s.hong, hong: s.cho !== null && s.hong, bam };
}
