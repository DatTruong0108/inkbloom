// Mã mời trong link ?m=. Nhớ trên máy, và luôn để lại trên địa chỉ trang chủ (D-21).
const KHOA = "ma-moi";
const TOI_DA = 200; // bằng mức server nhận
let nho = ""; // dùng khi bộ nhớ của máy bị chặn

const trenDiaChi = () => new URLSearchParams(location.search).get("m")?.trim().slice(0, TOI_DA) ?? "";

/** Mã trên địa chỉ luôn thắng mã đã nhớ, vì đó là link mời vừa mở. */
export function docMaMoi(): string {
  const moi = trenDiaChi();
  try {
    if (moi) localStorage.setItem(KHOA, moi);
    nho = moi || localStorage.getItem(KHOA) || nho;
  } catch {
    nho = moi || nho;
  }
  return nho;
}

/** Địa chỉ mất mã, như khi bấm link ở thanh tab, thì gắn lại. */
export function ganMaMoi() {
  const ma = docMaMoi();
  if (!ma || trenDiaChi() === ma) return;
  const moi = new URL(location.href);
  moi.searchParams.set("m", ma);
  history.replaceState(null, "", moi);
}
