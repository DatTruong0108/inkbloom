import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Áp cho mọi đường dẫn, kể cả ảnh thiệp.
const HEADER_CHUNG = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" }, // cho trình duyệt cũ chưa hiểu frame-ancestors
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Trang khác chỉ thấy tên miền, không thấy mã mời ?m= trong địa chỉ.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Ảnh thiệp không có thẻ meta nên phải chặn lập chỉ mục bằng header.
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: () => [{ source: "/:path*", headers: HEADER_CHUNG }],
  // Font vẽ thiệp đọc bằng fs, phải khai báo để Vercel đóng gói theo.
  outputFileTracingIncludes: { "/thiep/[ma]/anh": ["./assets/fonts/*.woff"] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Chỉ khi chạy `npm run dev`.
const chiDev = (): NextConfig => ({
  // Trang page.dev.tsx, như /xem-thu, không có trong bản build (D-13).
  pageExtensions: ["dev.tsx", "tsx", "ts"],
  // Cho điện thoại cùng Wi-Fi mở bằng địa chỉ mạng nội bộ của chính máy này.
  allowedDevOrigins: Object.values(networkInterfaces())
    .flatMap((ds) => ds ?? [])
    .filter((d) => d.family === "IPv4" && !d.internal)
    .map((d) => d.address),
});

const cauHinh = (phase: string): NextConfig => ({ ...nextConfig, ...(phase === PHASE_DEVELOPMENT_SERVER && chiDev()) });
export default cauHinh;
