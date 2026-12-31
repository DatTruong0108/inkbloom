"use client";

import { useEffect } from "react";

const LECH_IT_NHAT = 150; // thanh địa chỉ co giãn cũng đổi chiều cao, nhưng ít hơn mức này
const LE = 8;
const CHO_BAM_XONG = 100; // cú chạm trên điện thoại báo mất con trỏ trước, báo bấm sau
const laOGo = (e: Element | null) => !!e?.matches("textarea, input:not([type=radio], [type=checkbox])");

/**
 * Không vẽ gì. Bàn phím ảo mở thì gắn `data-ban-phim` vào <html> để ẩn thanh tab, và kéo ô đang gõ lên trên bàn phím.
 * iPhone và Chrome chỉ thu nhỏ visualViewport. Vài trình duyệt trong app, như Zalo trên Android, thu nhỏ cả trang.
 * Vì vậy so với chiều cao lớn nhất từng thấy ở bề rộng này, không so với innerHeight.
 */
export default function BanPhim() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const caoNhat = new Map<number, number>();
    let hen: ReturnType<typeof setTimeout> | undefined;
    let henDong: ReturnType<typeof setTimeout> | undefined;
    let dangNhan = false;

    const dangMo = () => {
      const cao = Math.max(caoNhat.get(innerWidth) ?? 0, innerHeight);
      caoNhat.set(innerWidth, cao);
      return laOGo(document.activeElement) && cao - vv.height * vv.scale > LECH_IT_NHAT;
    };
    const keoLen = () => {
      const o = document.activeElement;
      if (!o || !dangMo()) return;
      const [tren, duoi] = [vv.offsetTop + LE, vv.offsetTop + vv.height - LE];
      // Cả cụm gồm ô gõ và nút đi kèm mà không vừa thì ưu tiên ô gõ.
      const cum = (o.closest("[data-tren-ban-phim]") ?? o).getBoundingClientRect();
      const r = cum.height <= duoi - tren ? cum : o.getBoundingClientRect();
      if (r.top < tren || r.height > duoi - tren) window.scrollBy(0, r.top - tren);
      else if (r.bottom > duoi) window.scrollBy(0, r.bottom - duoi);
    };
    const xet = () => {
      const mo = dangMo();
      const truoc = "banPhim" in document.documentElement.dataset;
      if (mo === truoc) return;
      if (!mo) {
        // Bỏ chỗ chừa thì trang co lại. Ngón tay còn đang nhấn mà co thì nút chạy đi, cú bấm rơi ra ngoài.
        if (dangNhan) return;
        delete document.documentElement.dataset.banPhim;
        return;
      }
      document.documentElement.dataset.banPhim = "";
      // Chờ bàn phím trượt lên xong. Chỉ kéo lúc vừa mở, để không giành cuộn với người dùng.
      clearTimeout(hen);
      hen = setTimeout(keoLen, 150);
    };
    const doiO = () => {
      xet();
      if (!dangMo()) return;
      clearTimeout(hen);
      hen = setTimeout(keoLen, 150);
    };
    const xetSau = () => {
      clearTimeout(henDong);
      henDong = setTimeout(xet, CHO_BAM_XONG);
    };
    const nhan = () => {
      dangNhan = true;
    };
    const tha = () => {
      dangNhan = false;
      xetSau();
    };
    xet();
    vv.addEventListener("resize", xet);
    document.addEventListener("focusin", doiO);
    document.addEventListener("focusout", xetSau);
    document.addEventListener("pointerdown", nhan, true);
    document.addEventListener("pointerup", tha, true);
    document.addEventListener("pointercancel", tha, true);
    return () => {
      clearTimeout(hen);
      clearTimeout(henDong);
      vv.removeEventListener("resize", xet);
      document.removeEventListener("focusin", doiO);
      document.removeEventListener("focusout", xetSau);
      document.removeEventListener("pointerdown", nhan, true);
      document.removeEventListener("pointerup", tha, true);
      document.removeEventListener("pointercancel", tha, true);
      delete document.documentElement.dataset.banPhim;
    };
  }, []);
  return null;
}
