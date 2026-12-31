"use client";

import { useEffect, useState } from "react";
import KhungCho from "../features/cho/KhungCho";
import OngDo from "../features/cho/OngDo";

const NUT = "min-h-12 rounded-lg border-2 border-muc px-4 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do";
const MAU = { "light dark": "Theo máy", light: "Sáng", dark: "Tối" };
const CHU = ["Ông đồ đang mài mực", "Đang soát vần"];

// Giống luật prefers-reduced-motion trong globals.css, để thử mà không phải đổi cài đặt của máy.
const CSS = `
[data-giam] * { animation: none !important; transition: none !important; }
@keyframes xem-thu-xoay { to { transform: rotate(1turn); } }
.xem-thu-mau { animation: xem-thu-xoay 3s linear infinite; }`;

// Thêm hiệu ứng mới (G1-22, G1-23, ...) thì thêm một dòng ở đây.
const HIEU_UNG: { ten: string; hinh?: React.ReactNode }[] = [
  { ten: "Ông đồ mài mực", hinh: <OngDo /> },
  { ten: "Ông đồ chấm bút", hinh: <OngDo tuThe="cham" /> },
  { ten: "Ông đồ viết", hinh: <OngDo tuThe="viet" /> },
  { ten: "Hình tạm đứng yên" },
  { ten: "Ô xoay để thử việc dừng", hinh: <div className="xem-thu-mau m-6 size-28 rounded-2xl bg-dieu" /> },
];

function ThuMot({ ten, hinh }: (typeof HIEU_UNG)[number]) {
  const [dangCho, datDangCho] = useState(false);
  const [viec, datViec] = useState(0);
  const [hetGio, datHetGio] = useState<number | null>(null);
  useEffect(() => {
    if (!dangCho || hetGio === null) return;
    const hen = setTimeout(() => datDangCho(false), hetGio);
    return () => clearTimeout(hen);
  }, [dangCho, hetGio]);
  const batDau = (ms: number | null) => {
    datHetGio(ms);
    datViec(0);
    datDangCho(true);
  };
  return (
    <section aria-label={ten} className="isolate grid gap-4 border-t-2 border-ke pt-6">
      <h2 className="text-xl font-bold">{ten}</h2>
      <div className="flex flex-wrap gap-2">
        {[100, 300, 3000].map((ms) => (
          <button key={ms} type="button" disabled={dangCho} onClick={() => batDau(ms)} className={`${NUT} disabled:border-ke disabled:text-mo`}>
            Chờ {ms} ms
          </button>
        ))}
        <button type="button" onClick={() => (dangCho ? datDangCho(false) : batDau(null))} className={NUT}>
          {dangCho ? "Có kết quả" : "Chờ mãi"}
        </button>
        <button type="button" onClick={() => datViec((v) => (v + 1) % CHU.length)} className={NUT}>
          Đổi dòng chữ
        </button>
      </div>
      <div>
        <KhungCho dangCho={dangCho} chu={CHU[viec]}>
          {hinh}
        </KhungCho>
        {!dangCho && <p>Kết quả nằm ở đây, hiện ra ngay khi hết chờ.</p>}
      </div>
    </section>
  );
}

export default function XemThu() {
  const [giam, datGiam] = useState(false);
  const [mau, datMau] = useState("light dark");
  useEffect(() => {
    const goc = document.documentElement;
    goc.style.colorScheme = mau;
    return () => {
      goc.style.colorScheme = "";
    };
  }, [mau]);
  return (
    <div data-giam={giam || undefined} className="grid gap-6">
      <style>{CSS}</style>
      <label className="flex min-h-11 items-center gap-3 font-bold">
        <input type="checkbox" checked={giam} onChange={(e) => datGiam(e.target.checked)} className="size-6 accent-dieu" />
        Giảm chuyển động
      </label>
      <fieldset>
        <legend className="font-bold">Màu nền</legend>
        <div className="flex flex-wrap gap-x-6">
          {Object.entries(MAU).map(([k, ten]) => (
            <label key={k} className="flex min-h-11 items-center gap-2">
              <input type="radio" name="mau" checked={mau === k} onChange={() => datMau(k)} className="size-6 accent-dieu" />
              {ten}
            </label>
          ))}
        </div>
      </fieldset>
      {HIEU_UNG.map((h) => (
        <ThuMot key={h.ten} {...h} />
      ))}
    </div>
  );
}
