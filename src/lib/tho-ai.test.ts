import { describe, expect, test } from "vitest";
import { hiepVan, tieng } from "./tho";
import { KHO_VAN, bocCacKhung, bocKhung, schemaTho, schemaYTruoc } from "./khung-van";
import { cauCanSua, chamTho, docPhuongAn, ghepCau, promptPhuongAn, soatBai } from "./ghep-cau";
import { kiemLoiChuc } from "./kiem-tra";
import { MAU_THO, promptYTruoc } from "./prompt";
import { type GoiTho, type SuKienGoi, type YeuCauTho, taoKiemTho, vongTho } from "./vong-tho";

const nam = { vung: "nam", toi: "con", goi: "cô Ba" } as const;

describe("khung vần", () => {
  test("mỗi nhóm: đúng thanh, mọi cặp hiệp vần, không trùng", () => {
    for (const n of KHO_VAN) {
      const ca = [...n.ngang, ...n.huyen];
      expect(new Set(ca).size).toBe(ca.length);
      n.ngang.forEach((t) => expect([t, tieng(t).thanh]).toEqual([t, "ngang"]));
      n.huyen.forEach((t) => expect([t, tieng(t).thanh]).toEqual([t, "huyền"]));
      for (const a of ca) for (const b of ca) expect([a, b, hiepVan(tieng(a), tieng(b))]).toEqual([a, b, true]);
    }
  });
  test("khung lục bát nào cũng cho vần và thanh đúng luật", () => {
    const L = "đi"; // tiếng bằng để lấp chỗ
    for (let i = 0; i < 500; i++) {
      const k = bocKhung("luc-bat");
      const c = (ds: string[]) => ds[Math.floor(Math.random() * ds.length)];
      const bai = [
        `${L} ${L} ${L} có ${L} ${c(k.c1t6)}`,
        `${L} ${L} ${L} có ${L} ${c(k.c2t6)} ${L} ${c(k.c2t8)}`,
        `${L} ${L} ${L} có ${L} ${c(k.c3t6)}`,
        `${L} ${L} ${L} có ${L} ${c(k.c4t6)} ${L} ${tieng(k.c4t6[0]).thanh === "ngang" ? "nhà" : "ta"}`,
      ];
      expect({ bai, loi: chamTho("luc-bat", bai) }).toEqual({ bai, loi: [] });
    }
  });
  test("schema: vần đứng trước câu, có enum", () => {
    const bai = schemaTho(bocKhung("tu-tuyet")).properties.bai.items;
    expect(Object.keys(bai.properties)).toEqual(["van", "cau"]);
    expect(bai.properties.van.properties.c1t7.enum.length).toBeGreaterThan(5);
  });
});

describe("ghép câu", () => {
  const sai = ["Một nhà đông đủ sum vầy", "Bánh tét xanh ngắt, chén trà tỏa hương", "Chuyện nào khó nói thì thôi", "Gắp thêm miếng nữa, mình ngồi bên nhau"];
  test("tìm được cách ghép đúng luật, giữ câu gốc còn lại", () => {
    const loi = chamTho("luc-bat", sai);
    expect(loi.length).toBeGreaterThan(0);
    expect(cauCanSua(loi)).toContain(1);
    const ra = ghepCau("luc-bat", sai, { 1: ["Chén trà nóng hổi, bánh nhiều", "Nồi kho ngọt nước, chén đầy tiếng vui"] });
    expect(ra).toEqual([sai[0], "Nồi kho ngọt nước, chén đầy tiếng vui", sai[2], sai[3]]);
    expect(promptPhuongAn("luc-bat", [{ cau: sai, loi: loi.map((l) => l.vi), canSua: cauCanSua(loi) }], { xungHo: nam, tranh: [] })).not.toMatch(
      /undefined|NaN/,
    );
  });
  test("không có cách nào thì trả null, bộ kiểm thêm được tôn trọng", () => {
    expect(ghepCau("luc-bat", sai, { 1: ["Sai luôn"] })).toBeNull();
    expect(ghepCau("luc-bat", sai, { 1: ["Nồi kho ngọt nước, chén đầy tiếng vui"] }, () => false)).toBeNull();
  });
  test("tám phương án cho cả bốn câu vẫn chấm nhanh", () => {
    const pa = Object.fromEntries([0, 1, 2, 3].map((i) => [i, Array(8).fill("Sai luôn")]));
    const t = performance.now();
    ghepCau("luc-bat", sai, pa);
    expect(performance.now() - t).toBeLessThan(2000);
  });
});

const DUNG = ["Một nhà đông đủ sum vầy", "Nồi kho ngọt nước, chén đầy tiếng vui", "Chuyện nào khó nói thì thôi", "Gắp thêm miếng nữa, mình ngồi bên nhau"];
const SAI_CAU_2 = DUNG.with(1, "Bánh tét xanh ngắt, chén trà tỏa hương");
const TU_TUYET = ["Quanh năm chạy việc bở hơi tai", "Tết đến ngồi đây ngắm đóa mai", "Chuyện cũ mang ra cười một trận", "Sang năm lại hẹn bữa cơm dài"];
const khongLoi = () => [];
const kiemNam = (chu: string) => kiemLoiChuc(chu, nam);

describe("tìm câu cần sửa", () => {
  test("bài mẫu đúng luật", () => {
    expect(soatBai("luc-bat", DUNG, kiemNam)).toMatchObject({ loi: [], canSua: [] });
    expect(soatBai("tu-tuyet", TU_TUYET, kiemNam)).toMatchObject({ loi: [], canSua: [] });
  });
  test("tứ tuyệt sai vần câu 4 thì xin câu 2 và 4", () => {
    const b = soatBai("tu-tuyet", TU_TUYET.with(3, "Sang năm lại hẹn bữa cơm nhà"), khongLoi);
    expect(b.loi).toEqual(["Câu 4, tiếng 7 “nhà” không vần với “mai”"]);
    expect(b.canSua).toEqual([1, 3]);
  });
  test("tứ tuyệt sai vần câu 2 thì xin câu 1 và 2", () => {
    expect(soatBai("tu-tuyet", TU_TUYET.with(0, "Quanh năm chạy việc bở hơi nhà"), khongLoi).canSua).toEqual([0, 1]);
  });
  test.each([
    ["luc-bat", DUNG.with(2, "Chuyện khó thì thôi")],
    ["tu-tuyet", TU_TUYET.with(2, "Chuyện cũ mang ra")],
  ] as const)("%s sai số tiếng thì xin cả 4 câu", (the, cau) => {
    expect(soatBai(the, cau, khongLoi)).toMatchObject({ saiSoTieng: true, canSua: [0, 1, 2, 3] });
  });
  test("đúng luật thơ mà dính từ kiêng thì chỉ xin câu dính", () => {
    const b = soatBai("luc-bat", DUNG.with(3, "Gắp thêm miếng vỡ, mình ngồi bên nhau"), kiemNam);
    expect(b).toMatchObject({ loi: ["Có từ kiêng “vỡ”"], canSua: [3], saiSoTieng: false });
  });
  test("lỗi chỉ thấy khi đọc cả bài thì xin cả 4 câu", () => {
    expect(soatBai("luc-bat", DUNG, (chu) => (chu.includes("\n") ? ["Lỗi cả bài"] : [])).canSua).toEqual([0, 1, 2, 3]);
  });
});

describe("đọc phương án", () => {
  const bai = [{ canSua: [1] }, { canSua: [0, 3] }];
  test("ghép theo số, đảo thứ tự, thiếu hay thừa đều không nhầm bài", () => {
    const sua = [
      { bai: 2, cau: 4, phuongAn: ["b2c4"] },
      { bai: 1, cau: 2, phuongAn: ["b1c2", 5, "", "hai\ndòng", "b1c2"] },
      { bai: 1, cau: 1, phuongAn: ["không xin câu này"] },
      { bai: 0, cau: 2, phuongAn: ["số lạ"] },
      { bai: 3, cau: 1, phuongAn: ["số lạ"] },
      { bai: 2, cau: 9, phuongAn: ["số lạ"] },
      { bai: "1", cau: 2, phuongAn: ["sai kiểu"] },
      null,
    ];
    expect(docPhuongAn({ sua }, bai)).toEqual([{ 1: ["b1c2"] }, { 3: ["b2c4"] }]);
  });
  test.each([null, [], {}, { sua: "x" }, "chữ"])("JSON lạ %j thì không có phương án nào", (json) => {
    expect(docPhuongAn(json, bai)).toEqual([{}, {}]);
  });
  test("mỗi câu nhận tối đa 6 phương án mỗi vòng", () => {
    const phuongAn = Array.from({ length: 9 }, (_, i) => `câu ${i}`);
    expect(docPhuongAn({ sua: [{ bai: 1, cau: 2, phuongAn }] }, bai)[0][1]).toHaveLength(6);
  });
  test("prompt gộp nhiều bài, ghi đúng số bài và câu cần sửa", () => {
    const b = (cau: string[]) => soatBai("luc-bat", cau, kiemNam);
    const p = promptPhuongAn("luc-bat", [b(SAI_CAU_2), b(DUNG.with(3, "Gắp thêm miếng vỡ, mình ngồi bên nhau"))], { xungHo: nam, tranh: [] });
    expect(p).toMatch(/Bài 1\n[^]*Cần phương án cho câu 1, 2, 3\.\n\nBài 2\n[^]*Có từ kiêng “vỡ”\nCần phương án cho câu 4\./);
  });
});

describe("ghép câu, phần thêm", () => {
  test("phương án có xuống dòng không làm bài thành 6 câu", () => {
    const baCau = `${DUNG[1]}\n${DUNG[2]}\nGắp thêm miếng nữa, cùng ngồi cho vui`;
    expect(chamTho("luc-bat", SAI_CAU_2.with(1, baCau))).toEqual([]); // 6 câu vẫn lọt luật lục bát
    expect(ghepCau("luc-bat", SAI_CAU_2, { 1: [baCau] })).toBeNull();
  });
  test("dùng được phương án thứ 12, bỏ từ thứ 13", () => {
    const pa = (n: number) => ({ 1: [...Array(n - 1).fill("Sai luôn"), DUNG[1]] });
    expect(ghepCau("luc-bat", SAI_CAU_2, pa(12))).toEqual(DUNG);
    expect(ghepCau("luc-bat", SAI_CAU_2, pa(13))).toBeNull();
  });
  test("12 phương án cho cả 4 câu, kèm kiemLoiChuc, dưới 2 giây", () => {
    // Mọi cách ghép đều đúng luật thơ nhưng dính từ kiêng, nên kiemLoiChuc phải chạy hết. Bài còn nhắc lại
    // bốn từ nhạy cảm có trong chuyện, nên lần nào cũng phải đọc tới chuyện: ca chậm nhất.
    const bai = ["Một nhà cưới, mập, sum vầy", "Nồi kho ngọt nước, béo đầy lương vui", DUNG[2], "Gắp thêm miếng vỡ, mình ngồi bên nhau"];
    const pa = Object.fromEntries(bai.map((c, i) => [i, Array(12).fill(c)]));
    const chuyen = "Cô hay pha trà cho cả nhà. ".repeat(20) + "Cô kể chuyện cưới, mập, béo, lương."; // gần 600 ký tự
    expect(chamTho("luc-bat", bai)).toEqual([]);
    const kiem = taoKiemTho({ xungHo: nam, chuyen });
    expect(kiem(bai.join("\n"))).toEqual(["Có từ kiêng “vỡ”"]);
    const t = performance.now();
    expect(ghepCau("luc-bat", bai, pa, (b) => !kiem(b).length)).toBeNull();
    expect(performance.now() - t).toBeLessThan(2000);
  });
});

describe("vòng viết và sửa thơ", () => {
  const y: YeuCauTho = { nguoiNhan: "Cô Ba", xungHo: nam, chuyen: "Cô hay nấu bún", giong: "am-ap", nhaCoTang: false, tranh: [], the: "luc-bat" };
  const congThuc = { hinh: "hũ mứt gừng", cachMo: "đếm ba điều" };
  const thuong = { kieu: "thuong", suyNghi: "mac-dinh" } as const;

  const batDau = { loai: "bat-dau", model: "a" } as const;
  const hetLuot = { loai: "het-luot", model: "a" } as const;
  // Cắt chữ thành hai mảnh, như khi đọc dần.
  const tra = (json: unknown): SuKienGoi[] => {
    const chu = JSON.stringify(json);
    return [batDau, { loai: "chu", chu: chu.slice(0, 9) }, { loai: "chu", chu: chu.slice(9) }];
  };
  const viet = (...bai: string[][]) => tra({ bai: bai.map((cau) => ({ cau })) });
  const sua = (...muc: [bai: number, cau: number, phuongAn: string[]][]) => tra({ sua: muc.map(([bai, cau, phuongAn]) => ({ bai, cau, phuongAn })) });
  const HONG = new Error("hỏng");

  /** Mỗi phần tử là một lần gọi. `guiThat` đếm request được gửi: bat-dau mà nơi gọi còn đọc tiếp. */
  const chay = async (
    kichBan: (SuKienGoi | Error)[][],
    them: { y?: Partial<YeuCauTho>; cach?: Parameters<typeof vongTho>[2]; han?: number; cham?: number } = {},
  ) => {
    const nhan: Parameters<GoiTho>[0][] = [];
    let guiThat = 0;
    const goi: GoiTho = async function* (yc) {
      const kb = kichBan[nhan.length];
      nhan.push(yc);
      if (!kb) throw new Error("gọi thừa");
      if (them.cham) await new Promise((xong) => setTimeout(xong, them.cham));
      for (const s of kb) {
        if (s instanceof Error) throw s;
        yield s;
        if (s.loai === "bat-dau") guiThat++;
      }
    };
    const ra = [];
    for await (const s of vongTho({ ...y, ...them.y }, congThuc, them.cach ?? thuong, goi, them.han)) ra.push(s);
    const xong = ra.at(-1);
    if (xong?.loai !== "xong") throw new Error("phải kết thúc bằng xong");
    return { nhan, guiThat, xong, bai: ra.filter((s) => s.loai === "bai"), sua: ra.filter((s) => s.loai === "sua") };
  };
  const vongCua = (r: Awaited<ReturnType<typeof chay>>) => r.bai.map((b) => b.vong);

  test("đủ 3 bài đạt ngay thì dừng, 1 lượt", async () => {
    const r = await chay([viet(SAI_CAU_2, DUNG, DUNG, DUNG, DUNG)]);
    expect(r.bai.map((b) => b.cau)).toEqual([DUNG, DUNG, DUNG]);
    expect(r.xong).toMatchObject({ soLuot: 1 });
    expect(r.nhan).toHaveLength(1);
    expect(r.sua).toEqual([]);
  });

  test("đạt ở vòng 1: 2 lượt, bài đạt ngay ra trước", async () => {
    const r = await chay([viet(SAI_CAU_2, DUNG, SAI_CAU_2, DUNG), sua([2, 2, [DUNG[1]]])]);
    expect(vongCua(r)).toEqual([0, 0, 1]);
    expect(r.sua).toEqual([{ loai: "sua", vong: 1, cau: [1, 2, 3] }]);
    expect(r.xong).toMatchObject({ soLuot: 2, hong: [{ cau: SAI_CAU_2 }] });
  });

  test("đạt ở vòng 2 nhờ ghép phương án của cả hai vòng: 3 lượt", async () => {
    // Câu 2 và câu 4 cùng hỏng. Vòng 1 chỉ chữa câu 2, vòng 2 chỉ chữa câu 4.
    const bai = SAI_CAU_2.with(3, "Gắp thêm miếng vỡ, mình ngồi bên nhau");
    const r = await chay([viet(bai), sua([1, 2, [DUNG[1]]]), sua([1, 4, [DUNG[3]]])]);
    expect(r.bai).toEqual([{ loai: "bai", cau: DUNG, vong: 2 }]);
    expect(r.xong).toEqual({ loai: "xong", soLuot: 3, hong: [] });
  });

  test("hỏng hết: đúng 3 lượt, không bài nào ra", async () => {
    const r = await chay([viet(SAI_CAU_2, SAI_CAU_2), sua([1, 2, ["Sai luôn"]]), sua([1, 2, ["Vẫn sai"]])]);
    expect(r.bai).toEqual([]);
    expect(r.xong).toMatchObject({ soLuot: 3, hong: [{ cau: SAI_CAU_2 }, { cau: SAI_CAU_2 }] });
    expect(r.nhan).toHaveLength(3);
  });

  test("model đầu lỗi giữa chừng: bỏ JSON dở, lượt lỗi vẫn tính nên chỉ còn 1 vòng sửa", async () => {
    const r = await chay([[...viet(DUNG).slice(0, 2), ...viet(SAI_CAU_2)], sua([1, 2, ["Sai luôn"]])]);
    expect(r.xong).toMatchObject({ soLuot: 3, hong: [{ cau: SAI_CAU_2 }] });
    expect(r.nhan).toHaveLength(2);
  });

  test("bat-dau thứ tư thì ngừng đọc trước khi request được gửi", async () => {
    const r = await chay([viet(SAI_CAU_2), [batDau, batDau, ...sua([1, 2, [DUNG[1]]])]]);
    expect(r.guiThat).toBe(3);
    expect(r.xong).toMatchObject({ soLuot: 3 });
    expect(r.bai).toEqual([]);
  });

  test("lượt bị 429 không tính", async () => {
    const r = await chay([[batDau, hetLuot, batDau, hetLuot, ...viet(SAI_CAU_2)], [batDau, hetLuot, ...sua([1, 2, ["Sai luôn"]])], sua([1, 2, [DUNG[1]]])]);
    expect(vongCua(r)).toEqual([2]);
    expect(r.xong).toMatchObject({ soLuot: 3 });
  });

  test("lượt viết hỏng thì kết thúc, báo kèm lỗi", async () => {
    const r = await chay([[batDau, HONG]]);
    expect(r.xong).toEqual({ loai: "xong", soLuot: 1, hong: [], loi: HONG });
  });

  test("vòng sửa hỏng thì giữ bài đã đạt, không gọi thêm", async () => {
    const r = await chay([viet(DUNG, SAI_CAU_2), [batDau, HONG]]);
    expect(vongCua(r)).toEqual([0]);
    expect(r.xong).toMatchObject({ soLuot: 2, loi: HONG });
    expect(r.nhan).toHaveLength(2);
  });

  test("JSON hỏng ở vòng 1 vẫn tính 1 lượt, vòng 2 sửa tiếp được", async () => {
    const r = await chay([viet(SAI_CAU_2), [batDau, { loai: "chu", chu: '{"sua":[' }], sua([1, 2, [DUNG[1]]])]);
    expect(vongCua(r)).toEqual([2]);
    expect(r.xong).toMatchObject({ soLuot: 3 });
  });

  test("bài không đúng 4 câu, câu xuống dòng hoặc câu trống bị loại trước khi sửa", async () => {
    const r = await chay([viet(DUNG.slice(0, 2), [...DUNG, ...DUNG.slice(0, 2)], DUNG.with(0, `${DUNG[0]}\n${DUNG[1]}`), DUNG.with(3, " "))]);
    expect(r.bai).toEqual([]);
    expect(r.xong).toEqual({ loai: "xong", soLuot: 1, hong: [] });
  });

  test("gửi 3 bài ít lỗi nhất, bài sai số tiếng xếp sau cùng", async () => {
    const saiSoTieng = DUNG.with(2, "Chuyện khó thì thôi"); // chỉ hiện 1 lỗi
    const motLoi = (chu: string) => DUNG.with(3, `Gắp thêm miếng ${chu}, mình ngồi bên nhau`);
    const r = await chay([viet(saiSoTieng, SAI_CAU_2, motLoi("vỡ"), motLoi("bể")), sua(), sua()]);
    const p = r.nhan[1].prompt;
    expect(p.indexOf("miếng vỡ")).toBeLessThan(p.indexOf("miếng bể"));
    expect(p.indexOf("miếng bể")).toBeLessThan(p.indexOf("tỏa hương"));
    expect(p).not.toContain("Chuyện khó thì thôi");
  });

  test("bài ghép đúng luật thơ mà phương án dính từ kiêng thì vẫn hỏng", async () => {
    const kieng = "Nồi kho ngọt nước, vỡ đầy tiếng vui";
    expect(chamTho("luc-bat", DUNG.with(1, kieng))).toEqual([]);
    const r = await chay([viet(SAI_CAU_2), sua([1, 2, [kieng]]), sua()]);
    expect(r.bai).toEqual([]);
  });

  test("bài có mã {ten} không được coi là đạt", async () => {
    const r = await chay([viet(DUNG.with(3, "Gắp thêm miếng nữa, {ten} ngồi bên nhau")), sua(), sua()]);
    expect(r.bai).toEqual([]);
    expect(r.xong.hong[0].loi).toEqual(["Không dùng mã {ten} trong thơ"]);
  });

  test("tứ tuyệt chạy cùng một vòng", async () => {
    const bai = TU_TUYET.with(3, "Sang năm lại hẹn bữa cơm nhà");
    const r = await chay([viet(bai), sua([1, 4, [TU_TUYET[3]]])], { y: { the: "tu-tuyet" } });
    expect(r.bai).toEqual([{ loai: "bai", cau: TU_TUYET, vong: 1 }]);
  });

  test("prompt thường: xin 6 bài, JSON không có van, đúng mức suy nghĩ", async () => {
    const r = await chay([viet(SAI_CAU_2), sua(), sua()]);
    expect(r.nhan[0].prompt).toContain("Viết 6 bài thơ");
    expect(JSON.stringify(r.nhan[0].dang)).not.toContain('"van"');
    expect(r.nhan.map((n) => [n.viec, n.suyNghi])).toEqual([
      ["viet", "mac-dinh"],
      ["sua", "mac-dinh"],
      ["sua", "mac-dinh"],
    ]);
  });
  test("khung vần: thêm đoạn hướng dẫn, JSON có van đứng trước cau", async () => {
    const r = await chay([viet(DUNG, DUNG, DUNG)], { cach: { kieu: "khung-van", suyNghi: "cao-hon" } });
    expect(r.nhan[0].prompt).toContain("chọn tiếng gieo vần");
    expect(JSON.stringify(r.nhan[0].dang)).toMatch(/"required":\["van","cau"\]/);
    expect(r.nhan[0].suyNghi).toBe("cao-hon");
    const suaCao = await chay([viet(SAI_CAU_2), sua(), sua()], { cach: { kieu: "khung-van", suyNghi: "cao-hon" } });
    expect(suaCao.nhan.map((n) => n.suyNghi)).toEqual(["cao-hon", "cao-hon", "cao-hon"]);
  });

  describe("cách d: ý trước, vần sau", () => {
    const yTruoc = { kieu: "y-truoc", suyNghi: "mac-dinh" } as const;
    const bai = (cau: string[], them: object = {}) => ({ y: ["ý một", "ý hai", "ý ba", "ý bốn"], van: {}, cau, dienXuoi: "kể lại", roNghia: "ro", ...them });

    test("prompt có mẫu và luật nghĩa, không có công thức bốc ngẫu nhiên", async () => {
      const r = await chay([tra({ bai: [bai(DUNG), bai(DUNG), bai(DUNG)] })], { cach: yTruoc });
      const p = r.nhan[0].prompt;
      for (const co of ["đậm đà tình thân", "trọn niềm chúc xuân", "Hai tiếng cuối của câu 4", '"dienXuoi"', "Cô hay nấu bún"]) expect(p).toContain(co);
      for (const khong of ["hũ mứt gừng", "đếm ba điều", "Đinh Mùi", "undefined", "{ten}"]) expect(p).not.toContain(khong);
      expect(vongCua(r)).toEqual([0, 0, 0]);
    });
    test("bài AI tự nhận tối nghĩa bị loại, không gửi đi sửa", async () => {
      const r = await chay([tra({ bai: [bai(DUNG, { roNghia: "toi" }), bai(SAI_CAU_2, { roNghia: "toi" })] })], { cach: yTruoc });
      expect(r.bai).toEqual([]);
      expect(r.xong).toEqual({ loai: "xong", soLuot: 1, hong: [] });
    });
    test("vòng sửa gửi kèm ý từng câu và luật nghĩa, cách khác thì không", async () => {
      const d = await chay([tra({ bai: [bai(SAI_CAU_2)] }), sua([1, 2, [DUNG[1]]])], { cach: yTruoc });
      expect(d.nhan[1].prompt).toContain(`Câu 2: ${SAI_CAU_2[1]} (ý: ý hai)`);
      expect(d.nhan[1].prompt).toContain("Luật về nghĩa");
      for (const n of d.nhan) expect(n.prompt).toContain('"con" là thanh bằng: không đặt ở tiếng 4');
      expect(vongCua(d)).toEqual([1]);
      const a = await chay([viet(SAI_CAU_2), sua([1, 2, [DUNG[1]]])]);
      expect(a.nhan[1].prompt).not.toMatch(/Luật về nghĩa|\(ý:/);
    });
    test("ý hoặc roNghia sai dạng thì vẫn dùng được bài", async () => {
      const r = await chay([tra({ bai: [bai(DUNG, { y: "x", roNghia: "?", dienXuoi: 5 })] })], { cach: yTruoc });
      expect(r.bai).toHaveLength(1);
    });
    test("tứ tuyệt thì báo lỗi, không gọi AI", async () => {
      await expect(chay([], { cach: yTruoc, y: { the: "tu-tuyet" } })).rejects.toThrow("chỉ có cho lục bát");
    });
    test("JSON: đúng thứ tự khóa, mỗi bài một khung vần mở đầu khác nhau", () => {
      const khung = bocCacKhung("luc-bat", 6);
      expect(new Set(khung.map((k) => k.c1t6.join())).size).toBe(6);
      const { bai } = schemaYTruoc(khung).properties;
      expect(bai).toMatchObject({ minItems: 6, maxItems: 6 });
      bai.prefixItems.forEach((b, i) => {
        expect(Object.keys(b.properties)).toEqual(["y", "van", "cau", "dienXuoi", "roNghia"]);
        expect(b.properties.van.properties.c1t6.enum).toEqual(khung[i].c1t6);
      });
    });
    test("bài mẫu đúng luật, người nhận nào cũng có 2 mẫu khác quan hệ", () => {
      for (const m of MAU_THO) expect(chamTho("luc-bat", m.cau)).toEqual([]);
      for (const goi of ["cô Ba", "ba má", "bố mẹ", "mày", "em", "anh", "ngoại"]) {
        const p = promptYTruoc({ ...y, xungHo: { ...nam, goi } });
        const co = MAU_THO.filter((m) => p.includes(m.cau[0]));
        expect(co).toHaveLength(2);
        expect(co.some((m) => m.trung.test(goi.toLowerCase()))).toBe(false);
      }
    });
  });

  test("thời hạn tính chung: lượt sau chỉ còn phần dư, hết giờ thì không gọi thêm", async () => {
    const r = await chay([viet(SAI_CAU_2), sua(), sua()], { han: 5000, cham: 50 });
    const [a, b, c] = r.nhan.map((n) => n.tong);
    expect(a).toBeGreaterThan(b);
    expect(b).toBeGreaterThan(c);
    expect((await chay([viet(SAI_CAU_2)], { han: 20, cham: 60 })).nhan).toHaveLength(1);
  });
});
