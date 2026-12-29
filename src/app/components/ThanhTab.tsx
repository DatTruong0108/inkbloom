"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

const TAB = [
  { ten: "Lời chúc", duongDan: "/", doan: null },
  { ten: "Cẩm nang", duongDan: "/cam-nang", doan: "cam-nang" },
];

/** Dưới cùng trên điện thoại, trên đầu ở màn hình rộng. Là link thật nên tắt JavaScript vẫn chuyển được. */
export default function ThanhTab() {
  const dangMo = useSelectedLayoutSegment();
  return (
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
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
