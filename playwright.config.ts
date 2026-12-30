import { defineConfig, devices } from "@playwright/test";

const CONG = 3100;
const CONG_DEV = 3101;
// scripts/e2e.mjs đặt biến này khi chỉ cần một máy chủ. Không đặt thì mở cả hai.
const mayChu = process.env.E2E_MAY_CHU;
// Next tự đọc .env.local. Ép rỗng để test không bao giờ gọi Gemini thật.
const env = { GEMINI_API_KEY: "", MA_MOI: "", NEXT_TELEMETRY_DISABLED: "1" };
// Ba cỡ màn hình trong YEU-CAU-PLAN.md, mỗi cỡ chạy trên cả hai trình duyệt.
const MAN_HINH = [
  { rong: 360, cao: 740 },
  { rong: 390, cao: 844 },
  { rong: 1280, cao: 800 },
];
// scripts/e2e.mjs đặt biến này trên Windows, nơi WebKit phải chạy trong WSL.
const webkitTuXa = process.env.WEBKIT_WS ? { connectOptions: { wsEndpoint: process.env.WEBKIT_WS, exposeNetwork: "<loopback>" } } : {};
const TRINH_DUYET = {
  chromium: { nho: devices["Pixel 7"], lon: devices["Desktop Chrome"] },
  webkit: { nho: devices["iPhone 14"], lon: devices["Desktop Safari"] },
};

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Không chạy lại test hỏng: test lúc được lúc không là lỗi cần sửa.
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${CONG}`,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    ...Object.entries(TRINH_DUYET).flatMap(([ten, { nho, lon }]) =>
      MAN_HINH.map(({ rong, cao }) => ({
        name: `${ten}-${rong}`,
        testIgnore: "**/e2e/xem-thu/**",
        use: { ...(rong < 768 ? nho : lon), ...(ten === "webkit" ? webkitTuXa : {}), viewport: { width: rong, height: cao } },
      })),
    ),
    // Trang /xem-thu chỉ có ở dev, nên test của nó chạy trên `next dev`.
    {
      name: "xem-thu",
      testDir: "e2e/xem-thu",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, baseURL: `http://localhost:${CONG_DEV}` },
    },
  ],
  webServer: [
    // Luôn build lại, để không bao giờ kiểm nhầm bản cũ.
    { ten: "build", command: `npm run build && npx next start -p ${CONG}`, url: `http://localhost:${CONG}` },
    // Chờ đúng trang này để nó được dịch xong trước khi test bắt đầu.
    { ten: "dev", command: `npx next dev -p ${CONG_DEV}`, url: `http://localhost:${CONG_DEV}/xem-thu` },
  ]
    .filter(({ ten }) => !mayChu || ten === mayChu)
    .map(({ command, url }) => ({ command, url, env, reuseExistingServer: false, timeout: 120_000 })),
});
