import type { Metadata, Viewport } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/phudu/600.css";
import "@fontsource/phudu/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Những ngày Xuân đi, Xuân lại lại",
  description: "Viết lời chúc Tết và cẩm nang đối đáp họ hàng",
  // App chỉ gửi cho người quen. Không dùng robots.txt, vì Zalo cần đọc trang để hiện ảnh xem trước.
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#D0070D" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className="antialiased">
      <body>{children}</body>
    </html>
  );
}
