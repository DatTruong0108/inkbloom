"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ganMaMoi } from "./ma-moi";

/** Không vẽ gì. Theo dõi địa chỉ để mã mời luôn còn đó, kể cả khi bấm tab “Lời chúc” lúc đang ở trang chủ. */
export default function GiuMaMoi() {
  const duongDan = usePathname();
  const thamSo = useSearchParams();
  useEffect(() => {
    if (duongDan === "/" && location.pathname === "/") ganMaMoi();
  }, [duongDan, thamSo]);
  return null;
}
