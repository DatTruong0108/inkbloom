import type { Metadata } from "next";
import XemThu from "./XemThu";

// Chỉ có khi chạy `npm run dev`: đuôi dev.tsx không được nhận khi build (D-13, xem next.config.ts).
export const metadata: Metadata = { title: "Xem thử hiệu ứng" };

export default function Trang() {
  return (
    <main className="mx-auto grid max-w-2xl gap-6 px-5 py-6">
      <h1 className="font-tua text-3xl font-extrabold text-do">Xem thử hiệu ứng</h1>
      <XemThu />
    </main>
  );
}
