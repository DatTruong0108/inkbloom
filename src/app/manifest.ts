import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Những ngày Xuân đi, Xuân lại lại",
    short_name: "Xuân lại lại",
    description: "Viết lời chúc Tết và cẩm nang đối đáp họ hàng",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#D0070D",
    theme_color: "#D0070D",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
