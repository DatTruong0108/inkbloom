"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Viec } from "./OngDo";
import { useCho } from "./use-cho";

/** Mất mạng nên không tải được cảnh thì để trống, vẫn còn dòng chữ. Không được làm hỏng cả trang. */
const taiCanh = () => import("./CanhCho").catch(() => ({ default: () => null }));
/** Cảnh kèm keyframes rất dài, nên tách khỏi JavaScript lần đầu và không dựng ở server. */
const CanhCho = dynamic(taiCanh, { ssr: false });

/** Bọc hình. Mọi animation CSS bên trong tự dừng khi khuất màn hình hoặc khi chuyển sang ứng dụng khác. */
function Hinh({ children }: { children: React.ReactNode }) {
  const khung = useRef<HTMLDivElement>(null);
  const [dung, datDung] = useState(false);
  useEffect(() => {
    let trongManHinh = true;
    const xet = () => datDung(document.hidden || !trongManHinh);
    const canh = new IntersectionObserver((ds) => {
      trongManHinh = ds.at(-1)!.isIntersecting;
      xet();
    });
    canh.observe(khung.current!);
    document.addEventListener("visibilitychange", xet);
    return () => {
      canh.disconnect();
      document.removeEventListener("visibilitychange", xet);
    };
  }, []);
  return (
    <div ref={khung} data-testid="canh-cho" data-dung={dung || undefined}>
      {children}
    </div>
  );
}

type Props = {
  dangCho: boolean;
  /** Nói đúng việc đang diễn ra. Đổi chữ thì trình đọc màn hình đọc lại, nên đừng đổi liên tục. */
  chu: string;
  viec?: Viec;
};

/**
 * Khung chung cho cảnh chờ. Luôn đặt sẵn trong trang và chỉ đổi `dangCho`,
 * vì trình đọc màn hình chỉ đọc vùng trạng thái đã có từ trước.
 * Đặt chung một ô `relative isolate` với kết quả, để cảnh mờ đi phía sau trong lúc kết quả hiện dần.
 */
export default function KhungCho({ dangCho, chu, viec = "mai" }: Props) {
  const canh = useCho(dangCho);
  const dangThu = canh === "thu";
  // Tải sẵn lúc trình duyệt rảnh, để bấm viết là có cảnh ngay.
  useEffect(() => {
    if (!window.requestIdleCallback) {
      const hen = setTimeout(taiCanh, 1000);
      return () => clearTimeout(hen);
    }
    const hen = window.requestIdleCallback(taiCanh);
    return () => window.cancelIdleCallback(hen);
  }, []);
  // Tắt chuyển động thì cảnh viết không có bàn tay, nên chỉ dùng cảnh mài mực. Đọc được ngay vì cảnh chỉ hiện ở trình duyệt.
  const giam = canh !== "an" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="relative">
      {canh !== "an" && (
        <div
          aria-hidden
          // Đang thu thì rời khỏi dòng chảy của trang, nằm sau kết quả và không chặn bấm.
          className={`flex justify-center ${dangThu ? "pointer-events-none absolute inset-x-0 top-0 -z-10" : ""}`}
        >
          <Hinh>
            <CanhCho cho={!dangThu} viec={giam ? "mai" : viec} />
          </Hinh>
        </div>
      )}
      <p role="status" className="text-center font-bold not-empty:py-4">
        {canh === "hien" && chu}
      </p>
    </div>
  );
}
