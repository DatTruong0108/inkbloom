import { useEffect, useMemo, useState } from "react";
import { laChuyenNang } from "@/lib/do-nang";

const NGUNG_GO = 1000;

/**
 * `nang`: tính ngay theo từng chữ, để giấu mọi thẻ. `hienLoiNhan`: chờ ngừng gõ một giây rồi mới hiện,
 * vì “bị ảnh đánh” có thể đang gõ dở thành “bị ảnh đánh giá” (D-50).
 */
export function useChuyenNang(chuyen: string) {
  const nang = useMemo(() => laChuyenNang(chuyen), [chuyen]);
  const [chuyenDaXet, setChuyenDaXet] = useState<string | null>(null);
  useEffect(() => {
    if (!nang) return;
    const hen = setTimeout(() => setChuyenDaXet(chuyen), NGUNG_GO);
    return () => clearTimeout(hen);
  }, [chuyen, nang]);
  // Đã hiện rồi mà gõ tiếp, chuyện vẫn nặng, thì giữ nguyên chứ không chớp tắt.
  if (!nang && chuyenDaXet !== null) setChuyenDaXet(null);
  return { nang, hienLoiNhan: nang && chuyenDaXet !== null, hienNgay: () => setChuyenDaXet(chuyen) };
}
