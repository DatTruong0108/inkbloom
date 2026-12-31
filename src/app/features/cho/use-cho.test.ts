import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type Canh, taoDongHo } from "./use-cho";

let canh: Canh;
let soLanBao: number;
let dongHo: ReturnType<typeof taoDongHo>;
beforeEach(() => {
  vi.useFakeTimers();
  canh = "an";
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
const hienCanh = () => {
  dongHo.dat(true);
  troi(200);
  expect(canh).toBe("hien");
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
  expect(canh).toBe("hien");
});
for (const daHien of [100, 5000])
  test(`cảnh đã hiện ${daHien} ms mà kết quả ra: báo ngay, còn mờ ở 599 ms, gỡ ở 601 ms`, () => {
    hienCanh();
    troi(daHien);
    dongHo.dat(false);
    expect(canh).toBe("thu");
    troi(599);
    expect(canh).toBe("thu");
    troi(2);
    expect(canh).toBe("an");
  });
test("chờ tiếp khi cảnh đang mờ thì hiện lại ngay, không bị gỡ giữa chừng", () => {
  hienCanh();
  dongHo.dat(false);
  troi(100);
  dongHo.dat(true);
  expect(canh).toBe("hien");
  troi(5000);
  expect(canh).toBe("hien");
});
test("dừng đồng hồ rồi đặt lại, như khi chuyển tab qua lại, thì cảnh không bị kẹt", () => {
  hienCanh();
  dongHo.dat(false);
  dongHo.dung();
  troi(5000);
  expect(canh).toBe("thu");
  dongHo.dat(false);
  troi(601);
  expect(canh).toBe("an");
});
test("dừng trong lúc chưa hiện thì không hiện nữa", () => {
  dongHo.dat(true);
  dongHo.dung();
  troi(5000);
  expect(soLanBao).toBe(0);
});
