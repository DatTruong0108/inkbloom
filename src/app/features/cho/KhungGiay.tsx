const CSS = `
.khung-giay{animation:kg-hien 200ms 200ms both ease-out}
.kg-to{position:relative;overflow:hidden;background:var(--dieu);border-radius:3px;box-shadow:inset 0 0 0 5px var(--dieu),inset 0 0 0 6.5px color-mix(in srgb,var(--vang) 65%,transparent)}
.kg-to::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgb(255 214 130/.28) 50%,transparent 70%);transform:translateX(-100%);animation:kg-anh 1500ms infinite ease-in-out;animation-delay:var(--tre,0ms)}
.kg-dong{height:.8rem;border-radius:99px;background:var(--vang);opacity:.38}
@keyframes kg-hien{from{opacity:0}}
@keyframes kg-anh{60%,to{transform:translateX(100%)}}`;

const DONG = [
  ["62%", "88%"],
  ["48%", "94%", "70%"],
  ["70%", "82%"],
];

/** Khung chờ khi chuyển tab: vài tờ giấy điều có viền nhũ vàng, ánh sáng lướt qua. Chỉ hiện khi chờ quá 200 ms. */
export default function KhungGiay({ chu = "Đang mở cẩm nang…" }: { chu?: string }) {
  return (
    <div className="khung-giay mx-auto grid max-w-2xl gap-4 px-5 py-6">
      <style href="khung-giay" precedence="default">
        {CSS}
      </style>
      <p role="status" className="font-bold">
        {chu}
      </p>
      {DONG.map((ds, i) => (
        <div key={i} aria-hidden="true" className="kg-to grid gap-3 p-6" style={{ "--tre": `${i * 130}ms` } as React.CSSProperties}>
          {ds.map((w) => (
            <div key={w} className="kg-dong" style={{ width: w }} />
          ))}
        </div>
      ))}
    </div>
  );
}
