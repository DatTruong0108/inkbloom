"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link, { useLinkStatus } from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import KhungGiay from "../features/cho/KhungGiay";

const TAB = [
  { ten: "Lời chúc", duongDan: "/", doan: null },
  { ten: "Cẩm nang", duongDan: "/cam-nang", doan: "cam-nang" },
];

/**
 * Mạng chậm, bấm tab mà trang kia chưa tải trước xong thì phủ khung giấy đỏ lên trang cũ. Trễ 200 ms nên mở nhanh thì không thấy.
 * `loading.tsx` không lo được lúc này, vì Next giữ nguyên trang cũ tới khi có dữ liệu.
 */
function DangMo({ ten, bao }: { ten: string; bao: (chu: string) => void }) {
  const { pending } = useLinkStatus();
  const chu = `Đang mở ${ten}…`;
  useEffect(() => {
    if (!pending) return;
    const hen = setTimeout(() => bao(chu), 200);
    return () => {
      clearTimeout(hen);
      bao("");
    };
  }, [pending, chu, bao]);
  if (!pending) return null;
  return createPortal(
    <div
      data-testid="khung-tab"
      aria-hidden // phần đọc nằm ở vùng trạng thái có sẵn trong ThanhTab
      // Sự kiện React vẫn nổi lên link dù phần tử nằm ngoài nó, không chặn thì chạm vào khung là bấm tab lần nữa.
      onClick={(e) => e.stopPropagation()}
      className="khung-tab fixed inset-0 z-5 overflow-hidden bg-nen pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] md:pt-[calc(4rem+env(safe-area-inset-top))]"
    >
      <KhungGiay chu={chu} />
    </div>,
    document.body,
  );
}

/** Dưới cùng trên điện thoại, trên đầu ở màn hình rộng. Là link thật nên tắt JavaScript vẫn chuyển được. */
export default function ThanhTab() {
  const dangMo = useSelectedLayoutSegment();
  const [tin, datTin] = useState("");
  return (
    <>
      <nav
        aria-label="Các phần của app"
        className="sticky bottom-0 z-10 order-last bg-dieu pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:top-0 md:bottom-auto md:order-first md:pt-[env(safe-area-inset-top)] md:pb-0"
      >
        <ul className="mx-auto flex max-w-2xl gap-2 px-3 py-2 md:px-5">
          {TAB.map(({ ten, duongDan, doan }) => (
            <li key={duongDan} className="flex-1 md:flex-none">
              <Link
                href={duongDan}
                aria-current={doan === dangMo ? "page" : undefined}
                className="flex min-h-12 items-center justify-center rounded-lg px-5 font-bold text-tren-dieu outline-offset-2 hover:underline focus-visible:outline-3 focus-visible:outline-tren-dieu aria-[current=page]:bg-vang aria-[current=page]:text-tren-vang"
              >
                {ten}
                <DangMo ten={ten} bao={datTin} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* Trình đọc màn hình chỉ đọc vùng trạng thái đã có từ trước, nên để sẵn ở đây và chỉ đổi chữ. */}
      <p role="status" data-testid="bao-tab" className="sr-only">
        {tin}
      </p>
    </>
  );
}
