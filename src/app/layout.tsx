import type { Metadata, Viewport } from "next";
import { chuLatin, chuVn, tuaLatin, tuaVn } from "./font";
import "./globals.css";

export const metadata: Metadata = {
  title: "Những ngày Xuân đi, Xuân lại lại",
  description: "Viết lời chúc Tết và cẩm nang đối đáp họ hàng",
  // App chỉ gửi cho người quen. Không dùng robots.txt, vì Zalo cần đọc trang để hiện ảnh xem trước.
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#D0070D", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Tiện ích trình duyệt hay chèn class vào <html> trước khi React chạy. Chỉ bỏ qua thuộc tính của riêng thẻ này.
  return (
    <html suppressHydrationWarning lang="vi" className={`antialiased ${chuVn.variable} ${chuLatin.variable} ${tuaVn.variable} ${tuaLatin.variable}`}>
      <body>{children}</body>
    </html>
  );
}
