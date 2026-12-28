import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
