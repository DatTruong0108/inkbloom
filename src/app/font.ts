import localFont from "next/font/local";

// Mỗi font tách hai họ: bộ chữ có dấu đứng trước, bộ latin đứng sau (D-10).
// Bộ có dấu phải tắt adjustFontFallback, nếu không Arial chen vào giữa và chữ không dấu ra Arial.
// Next đọc file này lúc build nên mọi giá trị phải viết thẳng, không tách ra hằng số được.
// Dải ký tự lấy từ CSS của @fontsource.

export const chuVn = localFont({
  src: [
    { path: "../../node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--chu-vn",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value: "U+102-103, U+110-111, U+128-129, U+168-169, U+1A0-1A1, U+1AF-1B0, U+300-301, U+303-304, U+306, U+308-309, U+31B, U+323, U+1EA0-1EF9, U+20AB",
    },
  ],
});

export const chuLatin = localFont({
  src: [
    { path: "../../node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--chu-latin",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+D, U+20-7E, U+A0-FF, U+131, U+152-153, U+2C6, U+2DA, U+2DC, U+300-304, U+308-309, U+323, U+1EA0-1EA1, U+1EA4-1EAD, U+1EB8-1EB9, U+1EBE-1EC7, U+1ECC-1ECD, U+1ED0-1ED9, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2039-203A, U+2044, U+20AC, U+2122, U+2212, U+2215",
    },
  ],
});

export const tuaVn = localFont({
  src: [{ path: "../../node_modules/@fontsource/phudu/files/phudu-vietnamese-800-normal.woff2", weight: "800", style: "normal" }],
  variable: "--tua-vn",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value: "U+102-103, U+110-111, U+128-129, U+168-169, U+1A0-1A1, U+1AF-1B0, U+300-301, U+303-304, U+306, U+308-309, U+31B, U+323, U+1EA0-1EF9, U+20AB",
    },
  ],
});

export const tuaLatin = localFont({
  src: [{ path: "../../node_modules/@fontsource/phudu/files/phudu-latin-800-normal.woff2", weight: "800", style: "normal" }],
  variable: "--tua-latin",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+20-7E, U+A0-AC, U+AE-B4, U+B6-FF, U+131, U+152-153, U+1DE-1DF, U+22A-22B, U+2C6, U+2DA, U+2DC, U+300-304, U+308-309, U+323, U+1E2E-1E2F, U+1EA0-1EA1, U+1EA4-1EAD, U+1EB8-1EB9, U+1EBE-1EC7, U+1ECC-1ECD, U+1ED0-1ED9, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2039-203A, U+2044, U+20AC, U+2122, U+2191, U+2193, U+2212",
    },
  ],
});
