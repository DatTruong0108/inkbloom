import { useLayoutEffect, useState } from "react";

const CHO_TRUOC_KHI_HIEN = 200;
/** Bằng thời gian mờ trong CanhCho. */
const MO_DAN = 600;

/** `thu`: kết quả đã ra, cảnh mờ dần ở nền rồi mới gỡ. */
export type Canh = "an" | "hien" | "thu";

/** Phần tính giờ, tách khỏi React để thử bằng đồng hồ giả. Dùng setTimeout nên khuất màn hình vẫn gỡ được. */
export function taoDongHo(bao: (canh: Canh) => void) {
  let luc: Canh = "an";
  let hen: ReturnType<typeof setTimeout> | undefined;
  const doi = (moi: Canh) => {
    if (moi === luc) return;
    luc = moi;
    bao(moi);
  };
  return {
    dat(dangCho: boolean) {
      clearTimeout(hen);
      if (dangCho) {
        if (luc !== "an") return doi("hien");
        hen = setTimeout(() => doi("hien"), CHO_TRUOC_KHI_HIEN);
      } else if (luc !== "an") {
        doi("thu");
        hen = setTimeout(() => doi("an"), MO_DAN);
      }
    },
    dung() {
      clearTimeout(hen);
    },
  };
}

/** Khi nào cho hiện cảnh chờ. Không bao giờ giữ kết quả lại: nơi gọi cứ hiện kết quả ngay khi có. */
export function useCho(dangCho: boolean) {
  const [canh, datCanh] = useState<Canh>("an");
  const [dongHo] = useState(() => taoDongHo(datCanh));
  // Chạy trước khi vẽ, để cảnh nhường chỗ cùng lúc với kết quả hiện ra, trang không nhảy.
  useLayoutEffect(() => {
    dongHo.dat(dangCho);
    return () => dongHo.dung();
  }, [dongHo, dangCho]);
  return canh;
}
