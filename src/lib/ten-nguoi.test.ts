import { describe, expect, test } from "vitest";
import { demTu } from "./kiem-tra";
import { CHUYEN_TOI_DA } from "./lua-chon";
import { cacDangTen, giauTen, giauTenTrongXungHo, thayTen } from "./ten-nguoi";

const x = (goi: string) => ({ vung: "nam" as const, toi: "em", goi });

test("tên có tiếng gọi thì có hai dạng: nguyên ô và đã bỏ tiếng gọi, vì {ten} có thể đứng cho cả hai", () => {
  expect(cacDangTen(" anh  An ")).toEqual(["anh An", "An"]);
  expect(cacDangTen("An")).toEqual(["An"]);
  expect(cacDangTen("  ")).toEqual([]);
});

describe("giấu tên trong chuyện trước khi gửi", () => {
  test.each([
    ["Anh Nam hay pha trà, nam nào cũng vậy", "Nam", "Anh {ten} hay pha trà, {ten} nào cũng vậy"],
    ["Anh Nam hay pha trà", "anh Nam", "Anh {ten} hay pha trà"],
    ["Anh Nam và Nguyễn  Văn Nam", "Nguyễn Văn Nam", "Anh {ten} và {ten}"],
    ["năm nay nam hay cười", "Nguyễn Văn Nam", "năm nay nam hay cười"],
    ["Anh em bình an", "An", "Anh em bình {ten}"],
    ["Quỳnh hay cười, Trâm cũng vậy, đêm quỳnh nở", "Quỳnh Trâm", "{ten} hay cười, {ten} cũng vậy, đêm quỳnh nở"],
    ["Lan, Lan's (Lan)", "Lan", "{ten}, {ten}'s ({ten})"],
    ["Hùng tới".normalize("NFD"), "Hùng", "{ten} tới"],
    ["a.b với acb", "a.b", "{ten} với acb"],
    ["Không điền tên", "  ", "Không điền tên"],
  ])("%s | %s", (chuyen, ten, ra) => expect(giauTen(chuyen, ten)).toBe(ra));
  test("che tên nhiều tiếng không làm chuyện vừa đủ 10 từ bị hụt", () => {
    const chuyen = "Quỳnh Trâm hay pha trà mời cả phòng mỗi sáng";
    expect(demTu(chuyen)).toBe(10);
    expect(giauTen(chuyen, "Quỳnh Trâm")).toBe("{ten} {ten} hay pha trà mời cả phòng mỗi sáng");
    expect(giauTen(`${chuyen} nha`, "Quỳnh Trâm")).toBe("{ten} hay pha trà mời cả phòng mỗi sáng nha");
  });
  test("không vượt mức server nhận, không để lại nửa cái mã", () => {
    const ra = giauTen("An ".repeat(CHUYEN_TOI_DA / 3), "An");
    expect(ra.length).toBeLessThanOrEqual(CHUYEN_TOI_DA);
    expect(ra.replaceAll("{ten}", "").trim()).toBe("");
  });
});

test.each([
  ["anh Nam", "Nam", "anh"],
  ["anh Nam", "Nguyễn Văn Nam", "anh"],
  ["Nam", "Nam", "sếp"],
  ["ba", "Ba", "ba"],
  ["chị Quỳnh", "Quỳnh Trâm", "chị"],
  ["chị Trâm Quỳnh", "Quỳnh Trâm", "chị"],
  ["anh", "Quỳnh Anh", "anh"],
  ["anh", "Nam", "anh"],
  ["anh", "", "anh"],
  ["cô Lan", "cô Lan", "cô"],
  // Tên không nằm cuối, hoặc gõ chữ thường, cũng không được lọt.
  ["anh Nam béo", "Nam", "sếp"],
  ["Nam ca", "Nguyễn Văn Nam", "sếp"],
  ["nam", "Nam", "sếp"],
  ["mẹ", "Mẹ", "mẹ"],
  ["anh Namm", "Nam", "anh Namm"],
])("xưng hô “%s”, tên “%s” thì gửi “%s”", (goi, ten, ra) => expect(giauTenTrongXungHo(goi, ten, "sếp")).toBe(ra));

describe("thay {ten} sau khi nhận", () => {
  test.each([
    ["Em chúc anh {ten} vui", "Nam", "Em chúc anh Nam vui"],
    ["Em chúc anh {ten} vui", "anh Nam", "Em chúc anh Nam vui"],
    ["{ten} ơi, vui nha", "Nam", "Nam ơi, vui nha"],
    ["Em chúc anh {ten} vui", "", "Em chúc anh vui"],
    ["{ten} ơi! {ten} khỏe nha, thương {ten}", "", "Anh ơi! Anh khỏe nha, thương anh"],
    ["Chào {ten}", "$& $1", "Chào $& $1"],
    ["Chào {ten} {ten} nha", "Quỳnh Trâm", "Chào Quỳnh Trâm nha"],
    ["Không có mã", "Nam", "Không có mã"],
  ])("%s | %s", (chu, ten, ra) => expect(thayTen(chu, ten, x("anh"))).toBe(ra));
});
