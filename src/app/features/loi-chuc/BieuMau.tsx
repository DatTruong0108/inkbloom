"use client";

import { useLayoutEffect } from "react";
import { LUA_CHON_MAC_DINH } from "@/lib/lua-chon";
import ChonNguoi from "./ChonNguoi";
import { KHOA_LUA_CHON, useLuaChon } from "./use-lua-chon";

// HTML dựng sẵn chỉ có giá trị mặc định. Máy đã nhớ lựa chọn khác thì giấu các ô tới khi nạp xong, để không nhấp nháy.
// Sau 3 giây thì hiện lại, phòng khi JavaScript của trang tải hỏng.
const GIAU_TRUOC = `try {
  if (localStorage.getItem("${KHOA_LUA_CHON}")) {
    const h = document.documentElement;
    h.dataset.choNap = "";
    setTimeout(() => delete h.dataset.choNap, 3000);
  }
} catch {
  // Bộ nhớ bị chặn thì không có gì để nhớ, nên cũng không cần giấu.
}`;

export default function BieuMau() {
  const [daNho, doi] = useLuaChon();
  const daNap = daNho !== null;

  useLayoutEffect(() => {
    if (daNap) delete document.documentElement.dataset.choNap;
  }, [daNap]);

  return (
    <>
      {/* Chỉ chạy lúc trình duyệt đọc HTML. Khi chuyển tab, React vẽ lại thẻ này thì đổi kiểu để React không cảnh báo. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: GIAU_TRUOC }}
      />
      <form aria-label="Viết lời chúc" onSubmit={(e) => e.preventDefault()} className="mx-auto grid max-w-2xl gap-6 px-5 py-6 in-data-cho-nap:invisible">
        <ChonNguoi chon={daNho ?? LUA_CHON_MAC_DINH} doi={doi} />
      </form>
    </>
  );
}
