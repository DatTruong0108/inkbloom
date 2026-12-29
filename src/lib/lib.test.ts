import { describe, expect, test } from "vitest";
import { lucBat, tuTuyet } from "./tho";
import { NGUOI_NHAN, VUNG, dien, macDinh } from "./xung-ho";
import { demCauQuen, demTu, doMuc, kiemLoiChuc, mucCuoi } from "./kiem-tra";
import { CAM_NANG, KHO, layCauSan } from "./kho";
import { giaiMa, maHoa, type Thiep } from "./thiep";
import { bocCongThuc, promptLoiChuc } from "./prompt";

const nam = { vung: "nam", toi: "con", goi: "cô Ba" } as const;

describe("luật thơ", () => {
  test("Truyện Kiều qua, câu tiểu đối bị bắt", () => {
    expect(
      lucBat("Trăm năm trong cõi người ta\nChữ tài chữ mệnh khéo là ghét nhau\nTrải qua một cuộc bể dâu\nNhững điều trông thấy mà đau đớn lòng").loi,
    ).toEqual([]);
    expect(lucBat("Mai cốt cách tuyết tinh thần\nMỗi người một vẻ mười phân vẹn mười").loi).toHaveLength(1);
  });
  test("Bánh trôi nước qua, bài sai niêm bị bắt", () => {
    expect(tuTuyet("Thân em vừa trắng lại vừa tròn\nBảy nổi ba chìm với nước non\nRắn nát mặc dầu tay kẻ nặn\nMà em vẫn giữ tấm lòng son").loi).toEqual([]);
    expect(
      tuTuyet("Bảy nổi ba chìm với nước non\nThân em vừa trắng lại vừa tròn\nThân em vừa trắng lại vừa tròn\nMà em vẫn giữ tấm lòng son").loi.length,
    ).toBeGreaterThan(0);
  });
  test("đếm sai tiếng bị bắt", () => expect(lucBat("Năm mới vui\nChúc nhà mình an khang").loi.length).toBeGreaterThan(0));
});

describe("kho câu", () => {
  test("mọi câu văn xuôi qua luật kiêng kỵ ở cả ba vùng", () => {
    for (const c of KHO.filter((c) => c.the === "van-xuoi"))
      for (const vung of VUNG) {
        const n = NGUOI_NHAN.find((n) => n.nhom === c.nhom) ?? NGUOI_NHAN[4];
        const x = macDinh(n, vung);
        expect({ id: c.id, vung, loi: kiemLoiChuc(dien(c.chu, x), x) }).toEqual({ id: c.id, vung, loi: [] });
      }
  });
  test("mọi bài thơ đúng luật", () => {
    for (const c of KHO.filter((c) => c.the !== "van-xuoi"))
      expect({ id: c.id, loi: (c.the === "luc-bat" ? lucBat : tuTuyet)(c.chu).loi }).toEqual({ id: c.id, loi: [] });
  });
  test("cẩm nang đủ giọng theo mức", () => CAM_NANG.forEach((c) => expect(c.dap).toHaveLength(c.muc === 0 ? 3 : 2)));
  test("nhà có tang không mượn câu vui", () => expect(layCauSan("tg", "van-xuoi", 20).every((c) => c.nhom === "tg")).toBe(true));
});

describe("kiểm lời chúc", () => {
  test("bắt từ kiêng, sai xưng hô, tự nhắc chuyện cưới", () => {
    expect(kiemLoiChuc("Con chúc cô Ba hết nợ", nam)).toHaveLength(1);
    expect(kiemLoiChuc("Cháu chúc cô Ba năm mới vui", nam)).toHaveLength(1);
    expect(kiemLoiChuc("Con chúc cô Ba sớm có tin vui", nam)).toHaveLength(1);
    expect(kiemLoiChuc("Con chúc cô Ba vui vầy bên con cháu", nam)).toEqual([]);
    expect(kiemLoiChuc("Mâm có nải chuối xanh", { ...nam, vung: "bac" })).toEqual([]);
    expect(kiemLoiChuc("Mâm có nải chuối xanh", nam)).toHaveLength(1);
  });
  test("chuyện người dùng kể thì được nhắc", () => expect(kiemLoiChuc("Mừng con gái cô Ba mới cưới", nam, "con gái cô mới cưới")).toEqual([]));
  test("đếm từ và câu quen", () => {
    expect(demTu("Dì hay nấu bún cho cả nhà ăn mỗi sáng")).toBe(10);
    expect(demCauQuen(["Vạn sự như ý nha", "Chúc vui"])).toBe(1);
  });
});

test("mức nhạy cảm lấy phần cao hơn", () => {
  expect(doMuc("Sao mãi chưa có em bé?")).toBe(2);
  expect(doMuc("Sao dạo này mập ra vậy?")).toBe(1);
  expect(doMuc("Lương bao nhiêu?")).toBe(0);
  expect(mucCuoi(0, 1)).toBe(1);
  expect(mucCuoi(0, 0, true)).toBe(2);
});

test("thiệp đi vòng qua link vẫn nguyên, link hỏng trả null", () => {
  const t: Thiep = { v: 1, nen: "do", tieuDe: "Kính gửi cô Ba", dong: ["Con chúc cô năm mới bình an"], ky: "Đạt" };
  expect(giaiMa(maHoa(t))).toEqual(t);
  expect(giaiMa("abc")).toBeNull();
  expect(giaiMa(maHoa({ ...t, nen: "../x" }))).toBeNull();
});

test("prompt không còn mã lạ và có đúng cặp xưng hô", () => {
  const p = promptLoiChuc(
    { nguoiNhan: "Cô Ba", xungHo: nam, chuyen: "Cô hay nấu bún", giong: "am-ap", nhaCoTang: false, tranh: [], the: "luc-bat" },
    bocCongThuc(nam),
  );
  expect(p).toContain('tự xưng "con"');
  expect(p.replaceAll("{ten}", "")).not.toMatch(/{\w+}|undefined/);
});
