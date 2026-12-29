"use client";

// CHỈ CÓ KHI CHẠY DEV: bảng chỉnh tình huống để thử biểu mẫu. page.tsx không nạp file này ở production.
import { useState } from "react";
import { TEN_NHOM } from "@/lib/dem-cau";
import BieuMau from "./BieuMau";

const MANG = { thuong: "Bình thường", cham: "Chậm 4 giây", hong: "Lỗi", trong: "Không có câu" };
type Mang = keyof typeof MANG;

const caiDat = { mang: "thuong" as Mang, chiDuyet: false };
if (typeof window !== "undefined") {
  const goc = window.fetch;
  window.fetch = async (vao, cauHinh) => {
    if (typeof vao !== "string" || !vao.startsWith("/api/cau-san?")) return goc(vao, cauHinh);
    if (caiDat.mang === "hong") return new Response(null, { status: 500 });
    if (caiDat.mang === "trong") return Response.json({ mau: [] });
    if (caiDat.mang === "cham") await new Promise((xong) => setTimeout(xong, 4000));
    return goc(caiDat.chiDuyet ? `${vao}&chi=duyet` : vao, cauHinh);
  };
}

export default function BieuMauThu({ nhomDuyet }: { nhomDuyet: string[] }) {
  const [lan, setLan] = useState(0);
  const [mang, setMang] = useState<Mang>("thuong");
  const [chiDuyet, setChiDuyet] = useState(false);
  const [khoa, setKhoa] = useState<string[]>([]);
  const nhomMo = (chiDuyet ? nhomDuyet : Object.keys(TEN_NHOM)).filter((n) => !khoa.includes(n));

  const doi = (moi: Partial<typeof caiDat>) => {
    Object.assign(caiDat, moi);
    setMang(caiDat.mang);
    setChiDuyet(caiDat.chiDuyet);
    setLan((n) => n + 1); // lấy câu lại từ đầu
  };

  return (
    <>
      <details className="mx-auto mt-4 max-w-2xl border-2 border-dashed border-ke px-5 py-2 text-sm">
        <summary className="min-h-11 cursor-pointer content-center font-bold">Bảng thử (chỉ có khi chạy dev)</summary>
        <div className="grid gap-3 pb-3">
          <label className="flex min-h-11 items-center gap-2">
            <input type="checkbox" checked={chiDuyet} onChange={(e) => doi({ chiDuyet: e.target.checked })} />
            Chỉ dùng câu đã duyệt, giống production
          </label>
          <label className="flex min-h-11 items-center gap-2">
            Mạng khi lấy câu
            <select value={mang} onChange={(e) => doi({ mang: e.target.value as Mang })} className="min-h-11 border-2 border-ke bg-nen px-2 text-base">
              {Object.entries(MANG).map(([k, ten]) => (
                <option key={k} value={k}>
                  {ten}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Khóa nhóm thành “sắp có”</legend>
            <div className="flex flex-wrap gap-x-4">
              {Object.entries(TEN_NHOM)
                .filter(([k]) => k !== "ch")
                .map(([k, ten]) => (
                  <label key={k} className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={khoa.includes(k)}
                      onChange={(e) => setKhoa(e.target.checked ? [...khoa, k] : khoa.filter((x) => x !== k))}
                    />
                    {ten}
                  </label>
                ))}
            </div>
          </fieldset>
        </div>
      </details>
      <BieuMau key={lan} nhomMo={nhomMo} />
    </>
  );
}
