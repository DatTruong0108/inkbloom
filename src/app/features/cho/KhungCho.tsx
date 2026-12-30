"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useCho } from "./use-cho";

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
  /** Hình trang trí, trình đọc màn hình bỏ qua. */
  children?: React.ReactNode;
};

/**
 * Khung chung cho mọi hiệu ứng chờ. Luôn đặt sẵn trong trang và chỉ đổi `dangCho`,
 * vì trình đọc màn hình chỉ đọc vùng trạng thái đã có từ trước.
 */
export default function KhungCho({ dangCho, chu, children }: Props) {
  const canh = useCho(dangCho);
  const dangThu = canh.luc === "thu";
  return (
    <div className="relative">
      {canh.luc !== "an" && (
        <div
          aria-hidden
          // Đang thu thì rời khỏi dòng chảy của trang, nằm sau kết quả và không chặn bấm.
          className={`flex justify-center transition-opacity ease-linear ${dangThu ? "pointer-events-none absolute inset-x-0 top-0 -z-10 opacity-0" : ""}`}
          style={dangThu ? { transitionDuration: `${canh.trong}ms` } : undefined}
        >
          <Hinh>{children ?? <Image src="/logo.svg" alt="" width={160} height={160} unoptimized className="rounded-2xl" />}</Hinh>
        </div>
      )}
      <p role="status" className="text-center font-bold not-empty:py-4">
        {canh.luc === "hien" && chu}
      </p>
    </div>
  );
}
