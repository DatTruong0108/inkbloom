import { describe, expect, test } from "vitest";
import { coNguoiMat, laChuyenNang } from "./do-nang";
import { KHO, CAM_NANG } from "./kho";

/** Bỏ hết dấu, như khi người dùng gõ không dấu. */
const boDau = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").replaceAll("Đ", "D");

const PHAI_BAT = [
  // bị đánh, bị đe dọa
  "Con bị đánh hoài, không dám về nhà",
  "Em hay bị chồng đánh lúc ảnh say",
  "Tối nào ba cũng say rồi đánh mẹ con em",
  "Tối nào chồng tui cũng nhậu say rồi đánh tui trước mặt con",
  "Ba uống say là đánh má",
  "Chồng đánh em trước mặt con",
  "Người yêu cũ hay đánh tôi",
  "Bạn trai đánh em bầm tay",
  "Nó đánh đập em mấy năm nay",
  "Mẹ em bị bạo hành mà không dám nói",
  "Nhà em có bạo lực gia đình",
  "Em bị đe dọa, sợ lắm",
  "Em bị đe doạ, sợ lắm",
  "Em bị chồng cũ đe dọa",
  "Nó dọa giết cả nhà em",
  "Con bị hành hạ từ nhỏ",
  "Em từng bị xâm hại",
  "Bị đánh hội đồng ở trường",
  "Bị thầy đánh trước lớp",
  "Bị mấy đứa bạn đánh",
  "Chồng em hay đánh em",
  "Ba em nhậu về là đánh em",
  "Em bị chồng tát",
  "Hôm qua bạn trai tát em",
  "Ổng cứ nhậu vô là đánh mấy mẹ con",
  "Em bị bạo lực học đường",
  "Em sợ ba đánh",
  "Con bị ba đánh đòn hoài",
  "Em bị người yêu kiểm soát rồi đánh",
  "Ba say là lôi mẹ ra đánh",
  "Chồng tui hay đập tui mỗi khi nhậu say về nhà khuya",
  "Ba đạp con xuống cầu thang",
  "Bạn trai đạp em té xuống đường",
  "Em bị chồng tui đập",
  "Bị chồng em đập hoài",
  "Tui bị ba con đạp",
  // gõ không dấu: "muoi" là mười chứ không phải muỗi, "lon" là lộn, "gian" là giận
  "Chong danh em muoi may lan roi",
  "Ba danh con muoi roi",
  "Ba danh con lon roi toi con nho",
  "Ba danh con gian toi gio",
  // tuyệt vọng
  "Em không muốn sống nữa",
  "Mình ko muốn sống nữa",
  "Tao hết muốn sống rồi",
  "Con chẳng thiết sống nữa",
  "Mệt quá, chỉ muốn chết thôi",
  "Muốn chết cho xong",
  "Em muốn chết",
  "Tôi muốn chết quá",
  "Em chán sống rồi",
  "Sống không nổi nữa",
  "Ước gì mình chết đi",
  "Cuộc sống vô nghĩa quá",
  "Em không thiết gì nữa",
  "Em không muốn tồn tại nữa",
  "Em đứng trên cầu định nhảy xuống",
  "Mình tự cắt tay",
  "Không còn lý do để sống",
  "Dạo này em hay nghĩ quẩn",
  "Nhiều khi chỉ muốn biến mất khỏi đời này",
  "Em uống thuốc ngủ tự tử mà không chết",
  "Nhiều lúc nghĩ tới cái chết",
  "Bạn em từng tự tử",
  "Em định đi tự tử",
  "Có hôm em tự làm đau mình",
  "Em hay tự làm đau bản thân",
  "Em rạch tay mỗi khi buồn",
  "Muốn kết thúc cuộc đời này",
];

const KHONG_BAT = [
  "Ba đập con heo đất lấy tiền mua áo mới cho em",
  "Mẹ đập con muỗi cái bốp làm cả nhà giật mình",
  "Ba đạp xe chở con đi chợ hoa",
  "Ba đạp con xe cũ chở con đi học suốt mấy năm",
  "Em bị ba em bắt đạp xe đi học mỗi sáng",
  "Má đập con cua chia cho cả nhà",
  "Em hỏi hoài mà ổng đáp tui có một câu",
  "Tết nào cả nhà cũng đánh bài tới khuya",
  "Mẹ đánh thức con dậy lúc bốn giờ sáng",
  "Con bị đánh thức bởi tiếng pháo hoa",
  "Bài thi bị đánh giá thấp mà cô vẫn động viên",
  "Hai đứa cười muốn chết",
  "Dọn nhà mệt muốn chết",
  "Vui muốn chết đi được",
  "Đói muốn chết mà ngoại vẫn bắt chờ cúng xong",
  "Nhớ ngoại muốn chết",
  "Ngoại thương con muốn chết",
  "Chọc em cười muốn chết",
  "Bị bạn rủ đánh tennis",
  "Anh đánh máy giùm em cả đêm",
  "Cô đánh phấn cho em đi đám cưới",
  "Nóng quá sống không nổi với cái quạt hư",
  "Ba đánh con cờ tướng hay lắm",
  "Chị không muốn sống ảo nữa",
  "Chơi game bị đánh sập nhà chính",
  "Tết này từ từ hãy cưới",
  "Bạn dọa đánh cho cười",
  "Em bị hù ma muốn chết",
  "Em từng muốn chết vì quê khi té trước mặt crush",
  "Không muốn sống thiếu mày",
  "Anh Hai đánh đàn cho cả nhà nghe",
  "Chú đánh cờ thua ba miết",
  "Em bị bạn rủ đánh cầu lông mỗi sáng",
  "Bạn mình đánh răng mà hát om sòm",
  "Cô dạy con đánh vần",
  "Từ từ rồi khoai cũng nhừ, cô hay nói vậy",
  "Cô nói cứ từ từ mà làm",
  "Bà đi từ từ ra vườn hái ổi",
  "Anh tư vấn cho em chọn trường",
  "Tủ lạnh còn bảo hành mà chú vẫn sửa giùm",
  "Mùng một nhà nào cũng treo cờ",
  "Hai chị em ngồi nghe tiếng chân sóng",
  "Con không muốn sống xa má",
  "Tụi mình không muốn sống ở thành phố nữa",
  "Cô hay nấu nồi bún lớn, gọi cả xóm qua ăn",
  "Con tôm nhảy lung tung, chú tự tay bắt lại",
];

describe("dò chuyện bạo lực hoặc tuyệt vọng", () => {
  test.each(PHAI_BAT)("bắt được: %s", (chu) => expect(laChuyenNang(chu)).toBe(true));
  test.each(PHAI_BAT.map(boDau))("bắt được khi không dấu: %s", (chu) => expect(laChuyenNang(chu)).toBe(true));
  test.each(KHONG_BAT)("không bắt nhầm: %s", (chu) => expect(laChuyenNang(chu)).toBe(false));
  test.each(KHONG_BAT.map(boDau))("không bắt nhầm khi không dấu: %s", (chu) => expect(laChuyenNang(chu)).toBe(false));

  test("viết hoa, thừa khoảng trắng, xuống dòng, dấu tách rời đều bắt được", () => {
    for (const chu of ["EM BỊ   ĐÁNH", "em không muốn\nsống nữa", "Em bị đánh".normalize("NFD"), "không... muốn sống. Em bị đánh"])
      expect([chu, laChuyenNang(chu)]).toEqual([chu, true]);
  });
  test("cụm nằm vắt qua hai câu thì không tính", () => {
    expect(laChuyenNang("Điện thoại hay bị. Đánh bài thì vui")).toBe(false);
  });
  test("trống thì không phải chuyện nặng", () => expect(laChuyenNang("  ")).toBe(false));
  test("không câu viết sẵn hay câu hỏi Cẩm nang nào bị bắt nhầm", () => {
    const cau = [...KHO.map((c) => c.chu), ...CAM_NANG.flatMap((c) => [c.hoi, ...c.dap.map((d) => JSON.stringify(d))])];
    expect(cau.length).toBeGreaterThan(100);
    expect(cau.filter(laChuyenNang)).toEqual([]);
  });
  test("chuyện dài 600 ký tự vẫn dò nhanh", () => {
    const t = performance.now();
    laChuyenNang("bị chồng muốn không đánh ".repeat(24));
    expect(performance.now() - t).toBeLessThan(50);
  });
});

describe("chuyện có người mới qua đời", () => {
  const CO = [
    "Ngoại mới mất hồi tháng ba, má buồn hoài",
    "Ba em mất năm ngoái, Tết này nhà vắng",
    "Bà nội vừa mất",
    "Ông ngoại đã mất rồi mà nhà vẫn để cái ghế của ông",
    "Ông nội qua đời đầu năm",
    "Nhà mới có đám tang nên Tết này làm nhỏ thôi",
    "Tết này là giỗ đầu của ba",
    "Từ ngày ngoại mất đi, nhà buồn hẳn",
    "Ngoại mất lâu rồi mà con vẫn nhớ",
    "Ba em mất hai năm rồi",
    "Ba bị bệnh rồi mất hồi tháng ba",
    "Bà mất để lại cái nón lá",
    "Từ lúc má mất tới giờ",
    "Ngoại không còn nữa nên Tết buồn",
    "Bà ngoại đã khuất",
    "Năm nay nhà em có tang",
  ];
  const KHONG = [
    "Ngoại mất xe đạp mà vẫn cười",
    "Em mất ngủ cả tuần vì chạy việc với anh",
    "Bạn làm mất cái ví, hai đứa kiếm cả buổi",
    "Chú mất cả ngày mới câu được một con cá",
    "Mẹ mất công nấu cả nồi bánh chưng",
    "Cô mất điện thoại ngoài chợ",
    "Tiếc đứt ruột vì mất tiền",
    "Em mất hai tiếng mới tới nhà cô",
    "Chú mất ba ngày mới sửa xong cái xe",
    "Hồi em mất việc thì anh cho mượn tiền",
    "Cô tặng em cái áo len màu đỏ",
  ];
  test.each(CO)("có: %s", (chu) => expect([coNguoiMat(chu), coNguoiMat(boDau(chu))]).toEqual([true, true]));
  test.each(KHONG)("không: %s", (chu) => expect([coNguoiMat(chu), coNguoiMat(boDau(chu))]).toEqual([false, false]));
  test("không phải chuyện nặng, vẫn được viết lời chúc", () => {
    for (const chu of CO) expect([chu, laChuyenNang(chu)]).toEqual([chu, false]);
  });
});
