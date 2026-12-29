"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const TEN_FILE = "thiep-tet.png";
const moTaLoi = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

export default function ThuLuu({ duongDan }: { duongDan: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [nhatKy, setNhatKy] = useState<string[]>([]);
  const ghi = (dong: string) => setNhatKy((cu) => [...cu, dong]);

  // Tải ảnh trước: iPhone chỉ mở bảng chia sẻ khi gọi ngay lúc bấm, không được chờ tải.
  useEffect(() => {
    const huy = new AbortController();
    fetch(duongDan, { signal: huy.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`mã ${r.status}`))))
      .then((b) => {
        const f = new File([b], TEN_FILE, { type: "image/png" });
        setFile(f);
        setNhatKy([
          `Máy: ${navigator.userAgent}`,
          `Có chia sẻ: ${"share" in navigator ? "có" : "không"}`,
          `Chia sẻ được file ảnh: ${navigator.canShare?.({ files: [f] }) ? "có" : "không"}`,
        ]);
      })
      .catch((e: unknown) => {
        if (!huy.signal.aborted) setNhatKy([`Không tải được ảnh. ${moTaLoi(e)}`]);
      });
    return () => huy.abort();
  }, [duongDan]);

  const thu = async (ten: string, viec: () => unknown) => {
    try {
      await viec(); // gọi ngay trong lúc bấm, trước mọi lần chờ
      ghi(`${ten}: chạy, không báo lỗi`);
    } catch (e) {
      ghi(`${ten}: hỏng. ${moTaLoi(e)}`);
    }
  };

  const taiBlob = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file!);
    a.download = TEN_FILE;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  };
  const moNgoai = () => {
    const { host, pathname, href } = window.location;
    window.location.href = /Android/.test(navigator.userAgent) ? `intent://${host}${pathname}#Intent;scheme=https;end` : `x-safari-${href}`;
  };

  const nut = [
    { ten: "1. Chia sẻ ảnh", viec: () => navigator.share({ files: [file!] }), canFile: true },
    { ten: "2. Chia sẻ link", viec: () => navigator.share({ url: window.location.href }) },
    { ten: "3. Tải ảnh kiểu khác", viec: taiBlob, canFile: true },
    { ten: "4. Mở bằng Safari hoặc Chrome", viec: moNgoai },
    { ten: "5. Chép link", viec: () => navigator.clipboard.writeText(window.location.href) },
  ];
  const kieuNut = "min-h-11 rounded-lg border-2 border-ke px-4 py-2 text-left font-semibold disabled:opacity-50";

  return (
    <>
      {nut.map(({ ten, viec, canFile }) => (
        <button key={ten} type="button" className={kieuNut} disabled={canFile && !file} onClick={() => thu(ten, viec)}>
          {ten}
        </button>
      ))}
      <h2 className="text-xl font-bold">Kết quả</h2>
      <div role="status">
        <ul className="grid gap-1 text-sm break-words">
          {nhatKy.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      </div>
      <button type="button" className={kieuNut} onClick={() => thu("Chép kết quả", () => navigator.clipboard.writeText(nhatKy.join("\n")))}>
        Chép kết quả
      </button>
      <h2 className="text-xl font-bold">6. Nhấn giữ ảnh này để lưu</h2>
      {/* unoptimized: giữ đúng ảnh PNG gốc, để nhấn giữ lưu được bản đủ nét. */}
      <Image unoptimized src={duongDan} width={1080} height={1920} alt="Thiệp thử màu đỏ, chữ: Lưu được tấm này là chạy" className="h-auto w-full rounded-lg" />
    </>
  );
}
