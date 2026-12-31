"use client";

import { useEffect, useState } from "react";
import KhungCho from "../features/cho/KhungCho";
import KhungGiay from "../features/cho/KhungGiay";
import type { Viec } from "../features/cho/OngDo";
import TheLoiChuc from "../features/loi-chuc/TheLoiChuc";

const NUT = "min-h-12 rounded-lg border-2 border-muc px-4 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do";
const MAU = { "light dark": "Theo máy", light: "Sáng", dark: "Tối" };
const CHU = ["Ông đồ đang mài mực", "Đang soát vần"];

// Giống luật prefers-reduced-motion trong globals.css, để thử mà không phải đổi cài đặt của máy.
const CSS = `
[data-giam] * { animation: none !important; transition: none !important; }
[data-giam] .nm-roi { display: none; }
[data-giam] .khung-giay { animation: kg-hien 1ms 200ms both !important; }`;

const CANH: { ten: string; viec: Viec }[] = [
  { ten: "Ông đồ mài mực", viec: "mai" },
  { ten: "Ông đồ chấm bút viết lại", viec: "viet" },
];
const LOI_MAU = ["Lời chúc mẫu thứ nhất, hiện dần trong lúc cảnh mờ đi.", "Lời chúc mẫu thứ hai.", "Lời chúc mẫu thứ ba."];

function ThuMot({ ten, viec: viecDau, giam }: (typeof CANH)[number] & { giam: boolean }) {
  const [dangCho, datDangCho] = useState(false);
  const [chu, datChu] = useState(0);
  const [viec, datViec] = useState(viecDau);
  const [hetGio, datHetGio] = useState<number | null>(null);
  useEffect(() => {
    if (!dangCho || hetGio === null) return;
    const hen = setTimeout(() => datDangCho(false), hetGio);
    return () => clearTimeout(hen);
  }, [dangCho, hetGio]);
  const batDau = (ms: number | null) => {
    datHetGio(ms);
    datChu(0);
    datViec(viecDau);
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
        <button type="button" onClick={() => datChu((v) => (v + 1) % CHU.length)} className={NUT}>
          Đổi dòng chữ
        </button>
        <button type="button" onClick={() => datViec((v) => (v === "mai" ? "viet" : "mai"))} className={NUT}>
          Đổi cảnh
        </button>
        <button type="button" disabled={dangCho} onClick={() => batDau(2000)} className={`${NUT} disabled:border-ke disabled:text-mo`}>
          Thử cảnh mờ, lời chúc hiện
        </button>
      </div>
      {/* Giống ô trong KetQua.tsx */}
      <div className={`relative isolate ${dangCho ? "min-h-80" : ""}`}>
        {/* Nút giảm chuyển động ở trang này không đổi cài đặt của máy, nên phải tự chọn cảnh đứng yên được. */}
        <KhungCho dangCho={dangCho} chu={CHU[chu]} viec={giam ? "mai" : viec} />
        {!dangCho && (
          <div className="grid gap-4 transition-opacity duration-600 ease-in-out starting:opacity-0">
            <p>Kết quả nằm ở đây, hiện ra ngay khi hết chờ.</p>
            {LOI_MAU.map((loi) => (
              <p key={loi} className="min-h-24 rounded-2xl border-2 border-ke p-4">
                {loi}
              </p>
            ))}
          </div>
        )}
      </div>
      <p className="text-mo">Dòng này nằm dưới ô, không được nhảy lên khi cảnh tắt.</p>
    </section>
  );
}

const GACH = { daGach: () => false, doi: () => {} };
const LOI_THE = [
  "Chúc anh năm mới khỏe mạnh, đi đâu cũng gặp người thương.",
  "Năm mới mong anh về sớm ăn cơm nhà, việc để mai làm tiếp cũng được.",
  "Cảm ơn anh một năm qua kiên nhẫn với em. Tết này em mời anh ly cà phê nha.",
];

function ThuNetMuc() {
  const [lan, datLan] = useState({ so: 0, tungBan: false });
  const [soThe, datSoThe] = useState(3);
  // Giống AI: cách 1,5 giây ra một bản.
  useEffect(() => {
    if (soThe >= 3) return;
    const hen = setTimeout(() => datSoThe(soThe + 1), 1500);
    return () => clearTimeout(hen);
  }, [soThe]);
  const chayLai = (tungBan: boolean) => {
    datLan({ so: lan.so + 1, tungBan });
    datSoThe(tungBan ? 1 : 3);
  };
  return (
    <section aria-label="Nét mực nở hoa" className="grid gap-4 border-t-2 border-ke pt-6">
      <h2 className="text-xl font-bold">Nét mực nở hoa</h2>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => chayLai(false)} className={NUT}>
          Chạy lại, ba thẻ cùng lúc
        </button>
        <button type="button" onClick={() => chayLai(true)} className={NUT}>
          Chạy lại, từng thẻ như AI
        </button>
      </div>
      {/* Giống danh sách trong KetQua.tsx */}
      <div className="-mx-5 overflow-x-clip px-5">
        <ul className="mt-6 grid gap-12">
          {LOI_THE.slice(0, soThe).map((chu, i) => (
            <TheLoiChuc key={`${lan.so}|${i}`} chu={chu} sua={() => {}} gach={GACH} kieu={i} treMs={lan.tungBan ? 0 : i * 180} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ThuKhungGiay() {
  const [lan, datLan] = useState(0);
  return (
    <section aria-label="Khung giấy đỏ" className="grid gap-4 border-t-2 border-ke pt-6">
      <h2 className="text-xl font-bold">Khung giấy đỏ</h2>
      <button type="button" onClick={() => datLan(lan + 1)} className={`${NUT} justify-self-start`}>
        Chạy lại
      </button>
      <div className="-mx-5">
        <KhungGiay key={lan} />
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
      {CANH.map((c) => (
        <ThuMot key={c.ten} {...c} giam={giam} />
      ))}
      <ThuNetMuc />
      <ThuKhungGiay />
    </div>
  );
}
