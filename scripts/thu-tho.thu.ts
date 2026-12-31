// Phần chính của npm run thu-tho. Chạy qua Vitest để dùng được "@/" và server-only, không phải unit test.
import { randomBytes } from "node:crypto";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { test } from "vitest";
import type { SoLieuLuot } from "@/app/server/goi-ai";
import { taoGoiTho } from "@/app/server/goi-tho";
import { type TheTho, soatBai } from "@/lib/ghep-cau";
import { type Giong, MAU_THO, bocCongThuc } from "@/lib/prompt";
import { type CachViet, type GoiTho, type YeuCauTho, HAN_THO, TOI_DA_LUOT, docBai, docJson, taoKiemTho, vongTho } from "@/lib/vong-tho";
import type { XungHo } from "@/lib/xung-ho";

type TenCach = "a" | "c" | "d" | "d-cao";
const TU_CHON = JSON.parse(process.env.THU_THO ?? "null") as { cach: TenCach[]; the: TheTho[]; lan: number; model: string } | null;
if (!TU_CHON) throw new Error("Chạy bằng npm run thu-tho");
const { model } = TU_CHON;

const CACH: Record<TenCach, CachViet> = {
  a: { kieu: "thuong", suyNghi: "mac-dinh" },
  c: { kieu: "khung-van", suyNghi: "cao-hon" },
  d: { kieu: "y-truoc", suyNghi: "mac-dinh" },
  "d-cao": { kieu: "y-truoc", suyNghi: "cao-hon" },
};
// Chuyện tự đặt ra, không phải chuyện của ai. Không trùng MAU_THO và các câu ví dụ trong prompt,
// kẻo AI chép lại mà trông như viết hay.
const chuyen = (nguoiNhan: string, vung: XungHo["vung"], toi: string, goi: string, giong: Giong, chu: string) => ({
  nguoiNhan,
  xungHo: { vung, toi, goi },
  giong,
  chuyen: chu,
});
const CHUYEN = [
  chuyen("Bà ngoại", "nam", "con", "ngoại", "am-ap", "Ngoại trồng giàn mướp sau nhà, chiều nào cũng ngồi võng kể chuyện hồi xưa cho con nghe"),
  chuyen("Bạn thân", "nam", "tao", "mày", "di-dom", "Hai đứa đi Đà Lạt chạy lạc đường tới nửa đêm, hết xăng mà vẫn vừa dắt xe vừa hát"),
  chuyen("Sếp", "nam", "em", "anh", "kinh-trong", "Hôm em gửi nhầm đơn hàng, anh không la, ngồi gọi từng khách xin lỗi giúp em"),
  chuyen("Chú", "nam", "con", "chú", "di-dom", "Chú mê câu cá, có bữa ngồi cả ngày được đúng một con cá rô mà khoe cả xóm"),
  chuyen("Bác", "bac", "cháu", "bác", "kinh-trong", "Bác dạy cháu viết chữ đẹp từ hồi lớp một, giờ cháu vẫn giữ quyển vở bác tặng"),
];

// Hạn mức xem trong AI Studio ngày 2026-12-29 (D-41).
const laLite = model.includes("lite");
const MOI_PHUT = laLite ? 15 : 5;
const TOI_DA_REQUEST = laLite ? 30 : 9; // nhóm mạnh chỉ có 20 lượt mỗi ngày
const CUNG_LUC = 3;
const CUA_SO = 61_000; // một phút, thêm 1 giây cho chắc
const HAN_DO = laLite ? 90_000 : 240_000; // dài hơn hạn của app, để biết lần nào quá 40 giây

type Luot = { viec: "viet" | "sua"; msChuDau?: number; loi?: string } & Partial<Omit<SoLieuLuot, "model" | "ma">>;
type KetQua = {
  cach: TenCach;
  the: TheTho;
  lan: number;
  ms: number;
  luot: Luot[];
  /** `ma`: mã ngẫu nhiên, để chấm nghĩa mà không biết cách nào viết. */
  dat: { ma: string; cau: string[]; vong: number; ms: number }[];
  hong: { cau: string[]; loi: string[] }[];
  /** Mọi bài của lượt viết, chấm trước khi sửa. */
  baiDau: (ReturnType<typeof docBai>[number] & { dat: boolean; loi: string[] })[];
  van?: { co: number; truocCau: number; dungTieng: number };
  loi?: string;
};

const cho = (ms: number) => new Promise((xong) => setTimeout(xong, ms));
const giay = (ms?: number) => (ms === undefined ? "–" : `${(ms / 1000).toFixed(1)}s`);
const trungVi = (ds: number[]) => (ds.length ? [...ds].sort((a, b) => a - b)[Math.floor((ds.length - 1) / 2)] : undefined);
const lonNhat = (ds: number[]) => (ds.length ? Math.max(...ds) : undefined);
const TEN_THE: Record<TheTho, string> = { "luc-bat": "lục bát", "tu-tuyet": "tứ tuyệt" };

const cacTieng = (cau: unknown) =>
  typeof cau === "string"
    ? (cau
        .normalize("NFC")
        .toLowerCase()
        .match(/[\p{L}\p{M}]+/gu) ?? [])
    : [];
/** Cách có khung vần: AI có chọn vần trước khi viết câu không, và có dùng đúng tiếng đã chọn không. */
const soatVan = (json: unknown) => {
  const ra = { co: 0, truocCau: 0, dungTieng: 0 };
  for (const b of (json as { bai?: unknown[] } | null)?.bai ?? []) {
    const { van, cau } = (b ?? {}) as { van?: Record<string, unknown>; cau?: unknown[] };
    if (!van || !Array.isArray(cau)) continue;
    ra.co++;
    const khoa = Object.keys(b as object);
    if (khoa.indexOf("van") < khoa.indexOf("cau")) ra.truocCau++;
    // Khóa dạng c2t6: câu 2, tiếng 6.
    if (Object.entries(van).every(([k, t]) => cacTieng(cau[Number(k[1]) - 1])[Number(k[3]) - 1] === String(t).normalize("NFC").toLowerCase())) ra.dungTieng++;
  }
  return ra;
};

/** Năm tiếng liền nhau giống bài mẫu trong prompt thì coi là chép. */
const cum5 = (cau: string) => {
  const t = cacTieng(cau);
  return t.slice(4).map((_, i) => t.slice(i, i + 5).join(" "));
};
const CUM_MAU = new Set(MAU_THO.flatMap((m) => m.cau.flatMap(cum5)));
const chepMau = (cau: string) => cum5(cau).some((c) => CUM_MAU.has(c));

const moc: number[] = []; // lúc gửi từng request
let dangGiu = 0; // chỗ đã giữ cho các lần đang chạy mà chưa dùng
let nghiToi = 0;
let lucHetNghi = 0;
let dungVi = "";
const huy = new AbortController();
const dungHan = (vi: string) => {
  dungVi ||= vi;
};

/** Chờ tới khi phút này còn đủ chỗ cho cả một lần chạy, nên giữa chừng không phải nghỉ. */
const giuCho = async (conViec: () => boolean) => {
  for (;;) {
    if (dungVi || !conViec()) return false;
    if (moc.length + TOI_DA_LUOT > TOI_DA_REQUEST) {
      dungHan(`chạm trần ${TOI_DA_REQUEST} lượt gọi`);
      return false;
    }
    const nay = Date.now();
    const ganDay = moc.filter((m) => m > nay - CUA_SO).length;
    if (nay >= nghiToi && moc.length + dangGiu + TOI_DA_LUOT <= TOI_DA_REQUEST && ganDay + dangGiu + TOI_DA_LUOT <= MOI_PHUT) {
      dangGiu += TOI_DA_LUOT;
      return true;
    }
    await cho(500);
  }
};

const khiHetLuot = (batDau: number) => {
  if (lucHetNghi && batDau >= lucHetNghi) return dungHan("nghỉ 1 phút rồi vẫn bị 429, nhiều khả năng đã hết lượt trong ngày");
  if (Date.now() < nghiToi) return; // các lần chạy cùng lúc bị 429 thì tính là một
  nghiToi = lucHetNghi = Date.now() + CUA_SO;
  console.log("  Bị 429, nghỉ 1 phút rồi chạy tiếp.");
};

const chayMotLan = async (y: YeuCauTho, congThuc: ReturnType<typeof bocCongThuc>, cach: TenCach, lan: number): Promise<KetQua> => {
  const batDau = Date.now();
  const luot: Luot[] = [];
  let chuViet = "";
  let daGui = 0;
  // Đo riêng một model nên mỗi lần gọi chỉ có một request, số liệu luôn thuộc về lượt cuối.
  const khiXong = ({ ms, http, finishReason, blockReason, tokenSuyNghi, soManh }: SoLieuLuot) =>
    void Object.assign(luot[luot.length - 1], { ms, http, finishReason, blockReason, tokenSuyNghi, soManh });
  const goiThat = taoGoiTho({ huy: huy.signal, chiModel: model, khiXong });
  const goi: GoiTho = async function* (yc) {
    const tu = Date.now();
    const l: Luot = { viec: yc.viec };
    luot.push(l);
    try {
      for await (const s of goiThat(yc)) {
        if (s.loai === "bat-dau") {
          moc.push(Date.now());
          daGui++;
          dangGiu--;
        } else if (s.loai === "chu") {
          l.msChuDau ??= Date.now() - tu;
          if (yc.viec === "viet") chuViet += s.chu;
        }
        yield s;
      }
    } catch (e) {
      l.loi = (e as { ma?: string }).ma ?? "LOI_LA";
      throw e;
    }
  };

  const kq: KetQua = { cach, the: y.the, lan, ms: 0, luot, dat: [], hong: [], baiDau: [] };
  try {
    for await (const s of vongTho(y, congThuc, CACH[cach], goi, HAN_DO)) {
      if (s.loai === "bai") kq.dat.push({ ma: randomBytes(3).toString("hex"), cau: s.cau, vong: s.vong, ms: Date.now() - batDau });
      else if (s.loai === "xong") {
        kq.hong = s.hong;
        if (s.loi !== undefined) kq.loi = luot.at(-1)?.loi ?? "LOI_LA";
      }
    }
  } finally {
    // Cần ít hơn 3 lượt thì trả lại chỗ.
    dangGiu -= Math.max(0, TOI_DA_LUOT - daGui);
  }
  kq.ms = Date.now() - batDau;
  const json = docJson(chuViet);
  kq.baiDau = docBai(json).map((b) => {
    const { loi } = soatBai(y.the, b.cau, taoKiemTho(y));
    return { ...b, dat: !loi.length, loi };
  });
  if (CACH[cach].kieu !== "thuong") kq.van = soatVan(json);

  if (kq.loi === "HET_LUOT") khiHetLuot(batDau);
  if (kq.loi && ["KEY_BI_TU_CHOI", "THIEU_KEY", "LOI_LA"].includes(kq.loi)) dungHan(`lỗi ${kq.loi}`);
  return kq;
};

const ty = (a: number, b: number) => (b ? `${a}/${b} (${Math.round((a / b) * 100)}%)` : "–");
const bang = (dau: string[], dong: (string | number)[][]) => [dau, dau.map(() => "---"), ...dong].map((o) => `| ${o.join(" | ")} |`).join("\n");

const tomTat = (tatCa: KetQua[]) => {
  const nhom = TU_CHON.the.flatMap((the) =>
    TU_CHON.cach.map((cach) => ({ dau: [TEN_THE[the], cach], cach, ds: tatCa.filter((k) => k.the === the && k.cach === cach) })),
  );
  const muc: string[] = [`# Đo thơ: ${model}`, `${tatCa.length} lần chạy, ${moc.length} lượt gọi thật.${dungVi ? ` **Dừng sớm: ${dungVi}.**` : ""}`];

  for (const can of [1, 3])
    muc.push(
      `## Lần chạy có ít nhất ${can} bài đạt`,
      bang(
        ["Thể", "Cách", "Đạt ngay", "Sau vòng 1", "Sau vòng 2", "Không đủ", "Đủ trong 40 giây", "Đủ trong 40 giây, tính cả lần lỗi gọi"],
        nhom.map(({ dau, ds }) => {
          // Quá hạn là do model chậm, người dùng cũng gặp như vậy, nên vẫn tính là không đủ bài.
          const tinh = ds.filter((k) => !k.loi || k.loi === "QUA_HAN");
          const du = (loc: (d: KetQua["dat"][number]) => boolean) => tinh.filter((k) => k.dat.filter(loc).length >= can).length;
          const cot = [du((d) => d.vong <= 0), du((d) => d.vong <= 1), du(() => true), tinh.length - du(() => true), du((d) => d.ms <= HAN_THO)];
          const kipGio = ds.filter((k) => k.dat.filter((d) => d.ms <= HAN_THO).length >= can).length;
          return [...dau, ...cot.map((n) => ty(n, tinh.length)), ty(kipGio, ds.length)];
        }),
      ),
    );

  muc.push(
    "## Từng bài ở lượt viết, trước khi sửa",
    bang(
      ["Thể", "Cách", "Bài đúng luật ngay", "AI tự chấm tối nghĩa", "Câu chép bài mẫu", "Lỗi hay gặp nhất (số lần)"],
      nhom.map(({ dau, ds }) => {
        const bai = ds.flatMap((k) => k.baiDau);
        const dem = new Map<string, number>();
        for (const l of bai.flatMap((b) => b.loi)) {
          const loai = l.replace(/“[^”]*”/g, "“…”");
          dem.set(loai, (dem.get(loai) ?? 0) + 1);
        }
        const top = [...dem].sort((a, b) => b[1] - a[1]).slice(0, 3);
        return [
          ...dau,
          ty(bai.filter((b) => b.dat).length, bai.length),
          bai.filter((b) => b.roNghia === "toi").length,
          bai.flatMap((b) => b.cau).filter(chepMau).length,
          top.map(([l, n]) => `${l} (${n})`).join("; ") || "–",
        ];
      }),
    ),
    "## Thời gian và lỗi gọi",
    bang(
      [
        ...["Thể", "Cách", "Ra bài đầu, trung vị", "Ra bài đầu, chậm nhất", "Cả lần quá 40 giây"],
        ...["Chữ đầu tiên, trung vị", "Chữ đầu tiên, chậm nhất", "Token suy nghĩ, trung vị", "Lần hỏng vì lỗi gọi"],
      ],
      nhom.map(({ dau, ds }) => {
        const baiDau = ds.flatMap((k) => (k.dat.length ? [k.dat[0].ms] : []));
        const luot = ds.flatMap((k) => k.luot);
        const chu = luot.flatMap((l) => l.msChuDau ?? []);
        const loi = ds.flatMap((k) => k.loi ?? []);
        return [
          ...dau,
          giay(trungVi(baiDau)),
          giay(lonNhat(baiDau)),
          `${ds.filter((k) => k.ms > HAN_THO).length}/${ds.length}`,
          giay(trungVi(chu)),
          giay(lonNhat(chu)),
          trungVi(luot.flatMap((l) => l.tokenSuyNghi ?? [])) ?? "–",
          loi.length ? `${loi.length}: ${[...new Set(loi)].join(", ")}` : 0,
        ];
      }),
    ),
  );

  const hongGoi = tatCa.flatMap((k) => k.luot.filter((l) => l.loi).map((l) => ({ k, l })));
  if (hongGoi.length)
    muc.push(
      "## Từng lượt gọi hỏng",
      bang(
        ["Cách", "Lần", "Việc", "Lỗi", "Sau", "HTTP", "finishReason", "blockReason", "Token suy nghĩ", "Số mảnh nhận được"],
        hongGoi.map(({ k, l }) => [
          ...[k.cach, k.lan, l.viec === "viet" ? "viết" : "sửa", l.loi ?? "–", giay(l.ms)],
          ...[l.http ?? "–", l.finishReason ?? "–", l.blockReason ?? "–", l.tokenSuyNghi ?? "–", l.soManh ?? "–"],
        ]),
      ),
    );

  const coVan = nhom.filter((n) => CACH[n.cach].kieu !== "thuong");
  if (coVan.length)
    muc.push(
      "## Khung vần",
      bang(
        ["Thể", "Cách", "Bài có `van`", "`van` đứng trước `cau`", "Dùng đúng mọi tiếng đã chọn"],
        coVan.map(({ dau, ds }) => {
          const cong = (k: "co" | "truocCau" | "dungTieng") => ds.reduce((t, d) => t + (d.van?.[k] ?? 0), 0);
          return [...dau, cong("co"), ty(cong("truocCau"), cong("co")), ty(cong("dungTieng"), cong("co"))];
        }),
      ),
    );

  muc.push(
    [
      `- Lần hỏng vì lỗi gọi (429, quá tải) không tính vào hai bảng tỷ lệ đầu tiên, trừ cột cuối. App có model khác để đổi nên sẽ khá hơn cột cuối. Quá ${HAN_DO / 1000} giây (QUA_HAN) thì vẫn tính.`,
      "- Thời gian ra bài đầu là mức trên: tính tới khi xong cả lượt gọi. App đọc dần nên có thể nhanh hơn.",
      "- Mỗi cách chỉ có tối đa 5 lần chạy, nên chỉ thấy được khác biệt lớn.",
    ].join("\n"),
  );
  return muc.join("\n\n") + "\n";
};

const ghiTho = (k: KetQua, y: YeuCauTho) => {
  const tho = (cau: string[]) => cau.join("  \n");
  // Chỉ bài gốc có phần kể lại. Bài đã ghép câu thì phần đó không còn khớp.
  const keLai = (cau: string[]) => {
    const chu = k.baiDau.find((b) => b.cau.join() === cau.join())?.dienXuoi;
    return chu ? `\n\nAI kể lại: ${chu}` : "";
  };
  const bai = [
    ...k.dat.map((d) => `**Đạt, ${d.vong ? `đã ghép câu ở vòng ${d.vong}` : "ngay lượt đầu"}** (mã ${d.ma})\n\n${tho(d.cau)}${keLai(d.cau)}`),
    ...k.baiDau.filter((b) => b.roNghia === "toi").map((b) => `**Loại, AI tự chấm tối nghĩa**\n\n${tho(b.cau)}${keLai(b.cau)}`),
    ...k.hong.map((h) => `**Hỏng**\n\n${tho(h.cau)}\n\n${h.loi.map((l) => `- ${l}`).join("\n")}`),
  ];
  return `\n## ${TEN_THE[k.the]}, cách ${k.cach}, lần ${k.lan}: ${y.nguoiNhan}\n\nModel: ${model}. Chuyện: ${y.chuyen}\n\n${k.loi ? `Lỗi gọi: ${k.loi}\n\n` : ""}${bai.join("\n\n") || "Không có bài nào."}\n`;
};

/** Phiếu chấm nghĩa. Xếp theo mã ngẫu nhiên và không ghi cách viết, để người chấm không thiên vị. */
const phieuCham = (tatCa: KetQua[]) => {
  const bai = tatCa.flatMap((k) => k.dat.map((d) => ({ ...d, ...CHUYEN[k.lan - 1] }))).sort((a, b) => (a.ma < b.ma ? -1 : 1));
  return [
    `# Phiếu chấm nghĩa: ${bai.length} bài`,
    "Điền sau dấu hai chấm rồi lưu file.",
    "- **Hiểu ngay?** `c` là đọc một lần hiểu liền, `k` là không.\n- **Muốn gửi?** `gửi` là gửi ngay, `sửa` là sửa một hai chữ rồi gửi, `bỏ` là không dùng.",
    ...bai.flatMap((b) => [
      `## Bài ${b.ma}`,
      `Viết cho: ${b.nguoiNhan}. Chuyện: ${b.chuyen}`,
      b.cau.map((c) => `> ${c}`).join("  \n"),
      "- Hiểu ngay? (c/k): \n- Muốn gửi? (gửi/sửa/bỏ): ",
    ]),
  ].join("\n\n");
};

test("đo thơ", async () => {
  // Cùng một chuyện và công thức cho mọi cách, chạy sát nhau để không lệch vì giờ cao điểm.
  const viec = CHUYEN.slice(0, TU_CHON.lan).flatMap((c, i) =>
    TU_CHON.the.flatMap((the) => {
      const y: YeuCauTho = { ...c, the, nhaCoTang: false, tranh: [] };
      const congThuc = bocCongThuc(c.xungHo);
      return TU_CHON.cach.map((cach) => ({ y, congThuc, cach, lan: i + 1 }));
    }),
  );
  const toiDa = Math.min(viec.length * TOI_DA_LUOT, TOI_DA_REQUEST);
  const thuMuc = `do-tho/${new Date().toISOString().slice(0, 19).replaceAll(":", "-")}-${model}`;
  mkdirSync(thuMuc, { recursive: true });
  console.log(`\nModel ${model}, cách ${TU_CHON.cach.join(", ")}: ${viec.length} lần chạy, tối đa ${toiDa} lượt gọi.`);
  if (viec.length * TOI_DA_LUOT > TOI_DA_REQUEST) console.log(`Trần là ${TOI_DA_REQUEST} lượt nên có thể không chạy hết.`);
  console.log(`Ghi vào ${thuMuc}. Bấm Ctrl+C để dừng, số liệu đã có vẫn được giữ.\n`);

  const tatCa: KetQua[] = [];
  const lamTiep = async () => {
    while (await giuCho(() => viec.length > 0)) {
      const v = viec.shift();
      if (!v) {
        dangGiu -= TOI_DA_LUOT; // lần chạy khác vừa lấy mất việc cuối
        return;
      }
      const k = await chayMotLan(v.y, v.congThuc, v.cach, v.lan);
      tatCa.push(k);
      appendFileSync(`${thuMuc}/ket-qua.jsonl`, JSON.stringify({ model, ...k }) + "\n");
      appendFileSync(`${thuMuc}/tho.md`, ghiTho(k, v.y));
      writeFileSync(`${thuMuc}/tong-ket.md`, tomTat(tatCa));
      writeFileSync(`${thuMuc}/cham.md`, phieuCham(tatCa));
      console.log(
        `  ${tatCa.length}. Cách ${k.cach}, ${v.y.nguoiNhan}: ${k.dat.length} bài đạt, ${k.luot.length} lượt, ${giay(k.ms)}${k.loi ? `, lỗi ${k.loi}` : ""}`,
      );
    }
  };
  await Promise.all(Array.from({ length: CUNG_LUC }, lamTiep));
  const cuoi = tomTat(tatCa);
  writeFileSync(`${thuMuc}/tong-ket.md`, cuoi);
  console.log(`\n${cuoi}\nChấm thơ trong ${thuMuc}/cham.md trước, rồi chạy: npm run thu-tho -- --cham ${thuMuc}`);
  console.log("Chấm xong hãy mở tho.md, vì file đó ghi rõ cách viết.");
});
