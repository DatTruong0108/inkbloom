import type { NextConfig } from "next";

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

export default nextConfig;
