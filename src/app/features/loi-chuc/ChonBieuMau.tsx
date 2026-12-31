"use client";

import dynamic from "next/dynamic";
import BieuMau from "./BieuMau";

// Điều kiện này được tính lúc build, nên bảng thử không có trong bản production.
// Phải nạp từ phía trình duyệt: nạp trong page.tsx thì Next báo lỗi "Could not validate `instant`" khi chạy dev.
const BieuMauThu = process.env.NODE_ENV === "development" ? dynamic(() => import("./BieuMauThu")) : null;

export default function ChonBieuMau({ nhomMo }: { nhomMo: string[] }) {
  return BieuMauThu ? <BieuMauThu nhomDuyet={nhomMo} /> : <BieuMau nhomMo={nhomMo} />;
}
