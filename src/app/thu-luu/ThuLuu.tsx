"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

const TEN_FILE = "thiep-tet.png";
const KHOA = "thu-luu";

// Kết quả giữ trong phiên đang mở, vì có cách thử làm Zalo rời trang.
let nhatKy: string | null = null;
const nguoiNghe = new Set<() => void>();
const doc = () => {
  if (nhatKy === null) {
    try {
      nhatKy = sessionStorage.getItem(KHOA) ?? "";
    } catch {
      nhatKy = "";
    }
  }
  return nhatKy;
};
const ghi = (dong: string) => {
  nhatKy = doc() ? `${doc()}\n${dong}` : dong;
  try {
    sessionStorage.setItem(KHOA, nhatKy);
  } catch {
    // Bộ nhớ bị chặn thì kết quả vẫn còn trên trang tới khi rời đi.
  }
  nguoiNghe.forEach((f) => f());
};
const ghiMotLan = (ten: string, giaTri: string) => {
  if (!doc().includes(`${ten}: `)) ghi(`${ten}: ${giaTri}`);
};
const nghe = (f: () => void) => {
  nguoiNghe.add(f);
  return () => nguoiNghe.delete(f);
};

const moTaLoi = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

const thu = async (ten: string, viec: () => unknown, khiXong: string) => {
  try {
    const ketQua = viec(); // gọi ngay trong lúc bấm, trước mọi lần chờ
    ghi(`${ten}: đã bấm`);
    await ketQua;
    ghi(`${ten}: ${khiXong}`);
  } catch (e) {
    ghi(`${ten}: ${e instanceof Error && e.name === "AbortError" ? "bảng đã đóng, chưa chọn gì" : `hỏng. ${moTaLoi(e)}`}`);
  }
};

const KHONG_BIET = "đã gọi, máy không báo kết quả";
const CO_ANH = ["Có ảnh trong máy", "Không có ảnh"];
const KIEU_NUT = "min-h-11 rounded-lg border-2 border-ke px-4 py-2 text-left font-semibold disabled:opacity-50";

function XacNhan({ so, chon }: { so: number; chon: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {chon.map((c) => (
        <button key={c} type="button" className={`${KIEU_NUT} text-sm`} onClick={() => ghi(`${so}. XÁC NHẬN: ${c}`)}>
          {so}. {c}
        </button>
      ))}
    </div>
  );
}

export default function ThuLuu({ duongDan }: { duongDan: string }) {
  const [file, setFile] = useState<File | null>(null);
  const ketQua = useSyncExternalStore(nghe, doc, () => "");

  // Tải ảnh trước: iPhone chỉ mở bảng chia sẻ khi gọi ngay lúc bấm, không được chờ tải.
  useEffect(() => {
    ghiMotLan("Máy", navigator.userAgent);
    ghiMotLan("Có chia sẻ", "share" in navigator ? "có" : "không");
    const huy = new AbortController();
    fetch(duongDan, { signal: huy.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`mã ${r.status}`))))
      .then((b) => {
        const f = new File([b], TEN_FILE, { type: "image/png" });
        setFile(f);
        ghiMotLan("Chia sẻ được file ảnh", navigator.canShare?.({ files: [f] }) ? "có" : "không");
      })
      .catch((e: unknown) => {
        if (!huy.signal.aborted) ghi(`Không tải được ảnh. ${moTaLoi(e)}`);
      });
    return () => huy.abort();
  }, [duongDan]);

  const taiBlob = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file!);
    a.download = TEN_FILE;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  };
  const moNgoai = () => {
    const { host, pathname, search, href } = window.location;
    window.location.href = /Android/.test(navigator.userAgent) ? `intent://${host}${pathname}${search}#Intent;scheme=https;end` : `x-safari-${href}`;
  };

  const cach = [
    { ten: "1. Chia sẻ ảnh", viec: () => navigator.share({ files: [file!] }), khiXong: "bảng chia sẻ đã xong", canFile: true, chon: CO_ANH },
    { ten: "2. Chia sẻ link", viec: () => navigator.share({ url: window.location.href }), khiXong: "bảng chia sẻ đã xong" },
    { ten: "3. Tải ảnh kiểu khác", viec: taiBlob, khiXong: KHONG_BIET, canFile: true, chon: CO_ANH },
    { ten: "4. Mở bằng Safari hoặc Chrome", viec: moNgoai, khiXong: KHONG_BIET, chon: ["Đã mở trình duyệt", "Không mở"] },
    { ten: "5. Chép link", viec: () => navigator.clipboard.writeText(window.location.href), khiXong: "đã chép" },
  ];

  return (
    <>
      {cach.map(({ ten, viec, khiXong, canFile, chon }, i) => (
        <div key={ten} className="grid gap-2">
          <button type="button" className={KIEU_NUT} disabled={canFile && !file} onClick={() => thu(ten, viec, khiXong)}>
            {ten}
          </button>
          {chon && <XacNhan so={i + 1} chon={chon} />}
        </div>
      ))}
      <h2 className="text-xl font-bold">6. Nhấn giữ ảnh này để lưu</h2>
      {/* unoptimized: giữ đúng ảnh PNG gốc, để nhấn giữ lưu được bản đủ nét. */}
      <Image unoptimized src={duongDan} width={1080} height={1920} alt="Thiệp thử màu đỏ, chữ: Lưu được tấm này là chạy" className="h-auto w-full rounded-lg" />
      <XacNhan so={6} chon={CO_ANH} />
      <h2 className="text-xl font-bold">Kết quả</h2>
      <div role="status">
        <p className="text-sm break-words whitespace-pre-line">{ketQua}</p>
      </div>
      <button type="button" className={KIEU_NUT} onClick={() => thu("Chép kết quả", () => navigator.clipboard.writeText(doc()), "đã chép")}>
        Chép kết quả
      </button>
      <p>Không chép được thì chụp màn hình phần kết quả.</p>
    </>
  );
}
