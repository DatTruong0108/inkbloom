import { defineConfig, devices } from "@playwright/test";

const CONG = 3100;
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
  projects: Object.entries(TRINH_DUYET).flatMap(([ten, { nho, lon }]) =>
    MAN_HINH.map(({ rong, cao }) => ({
      name: `${ten}-${rong}`,
      use: { ...(rong < 768 ? nho : lon), ...(ten === "webkit" ? webkitTuXa : {}), viewport: { width: rong, height: cao } },
    })),
  ),
  webServer: {
    // Luôn build lại, để không bao giờ kiểm nhầm bản cũ.
    command: `npm run build && npx next start -p ${CONG}`,
    port: CONG,
    reuseExistingServer: false,
    timeout: 120_000,
    // Next tự đọc .env.local. Ép rỗng để test không bao giờ gọi Gemini thật.
    env: { GEMINI_API_KEY: "", MA_MOI: "", NEXT_TELEMETRY_DISABLED: "1" },
  },
});
