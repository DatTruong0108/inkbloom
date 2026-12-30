import { useLayoutEffect, useState } from "react";

const CHO_TRUOC_KHI_HIEN = 200;
const GIU_IT_NHAT = 500;

/** `thu`: kết quả đã ra, cảnh mờ dần ở nền trong `trong` ms nữa rồi mất. */
export type Canh = { luc: "an" } | { luc: "hien" } | { luc: "thu"; trong: number };

/** Phần tính giờ, tách khỏi React để thử bằng đồng hồ giả. */
export function taoDongHo(bao: (canh: Canh) => void) {
  let luc: Canh["luc"] = "an";
  let hienTu = 0;
  let hen: ReturnType<typeof setTimeout> | undefined;
  const doi = (canh: Canh) => {
    if (canh.luc === luc) return;
    luc = canh.luc;
    bao(canh);
  };
  return {
    dat(dangCho: boolean) {
      clearTimeout(hen);
      if (dangCho) {
        if (luc !== "an") return doi({ luc: "hien" });
        hen = setTimeout(() => {
          hienTu = performance.now();
          doi({ luc: "hien" });
        }, CHO_TRUOC_KHI_HIEN);
      } else if (luc !== "an") {
        const trong = GIU_IT_NHAT - (performance.now() - hienTu);
        if (trong <= 0) return doi({ luc: "an" });
        doi({ luc: "thu", trong });
        hen = setTimeout(() => doi({ luc: "an" }), trong);
      }
    },
    dung() {
      clearTimeout(hen);
    },
  };
}

/** Khi nào cho hiện cảnh chờ. Không bao giờ giữ kết quả lại: nơi gọi cứ hiện kết quả ngay khi có. */
export function useCho(dangCho: boolean) {
  const [canh, datCanh] = useState<Canh>({ luc: "an" });
  const [dongHo] = useState(() => taoDongHo(datCanh));
  // Chạy trước khi vẽ, để cảnh nhường chỗ cùng lúc với kết quả hiện ra, trang không nhảy.
  useLayoutEffect(() => {
    dongHo.dat(dangCho);
    return () => dongHo.dung();
  }, [dongHo, dangCho]);
  return canh;
}
