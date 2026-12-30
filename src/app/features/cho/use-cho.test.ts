import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Canh, taoDongHo } from "./use-cho";

let canh: Canh;
let soLanBao: number;
let dongHo: ReturnType<typeof taoDongHo>;
beforeEach(() => {
  vi.useFakeTimers();
  canh = { luc: "an" };
  soLanBao = 0;
  dongHo = taoDongHo((moi) => {
    canh = moi;
    soLanBao++;
  });
});
afterEach(() => {
  vi.useRealTimers();
});
const troi = (ms: number) => vi.advanceTimersByTime(ms);
/** Cảnh vừa hiện, tức mốc 0 của 500 ms. */
const hienCanh = () => {
  dongHo.dat(true);
  troi(200);
  expect(canh.luc).toBe("hien");
};

test("chờ 199 ms thì cảnh không hiện lần nào", () => {
  dongHo.dat(true);
  troi(199);
  dongHo.dat(false);
  troi(5000);
  expect(soLanBao).toBe(0);
});
test("chờ 201 ms thì cảnh hiện", () => {
  dongHo.dat(true);
  troi(201);
  expect(canh.luc).toBe("hien");
});
test("kết quả ra sớm: báo ngay lập tức, cảnh còn ở nền tới 499 ms, hết ở 501 ms", () => {
  hienCanh();
  troi(100);
  dongHo.dat(false);
  expect(canh).toEqual({ luc: "thu", trong: 400 });
  troi(399);
  expect(canh.luc).toBe("thu");
  troi(2);
  expect(canh.luc).toBe("an");
});
test("kết quả ra khi cảnh đã hiện 499 ms thì còn thu nốt, 501 ms thì tắt luôn", () => {
  hienCanh();
  troi(499);
  dongHo.dat(false);
  expect(canh).toEqual({ luc: "thu", trong: 1 });
  troi(1);
  expect(canh.luc).toBe("an");

  hienCanh();
  troi(501);
  dongHo.dat(false);
  expect(canh.luc).toBe("an");
});
test("chờ tiếp khi cảnh đang thu thì hiện lại ngay, không chớp", () => {
  hienCanh();
  dongHo.dat(false);
  troi(100);
  dongHo.dat(true);
  expect(canh.luc).toBe("hien");
  troi(5000);
  expect(canh.luc).toBe("hien");
});
test("dừng đồng hồ rồi đặt lại, như khi chuyển tab qua lại, thì cảnh không bị kẹt", () => {
  hienCanh();
  dongHo.dat(false);
  dongHo.dung();
  troi(5000);
  expect(canh.luc).toBe("thu");
  dongHo.dat(false);
  expect(canh.luc).toBe("an");
});
test("dừng trong lúc chưa hiện thì không hiện nữa", () => {
  dongHo.dat(true);
  dongHo.dung();
  troi(5000);
  expect(soLanBao).toBe(0);
});
