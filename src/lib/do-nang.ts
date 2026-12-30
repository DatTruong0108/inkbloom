// Dò chuyện bạo lực hoặc tuyệt vọng trong lời người dùng kể. Trúng thì không gọi AI, không đưa câu đùa nào (D-47).
// Dò theo cụm từ, không theo từ đơn: "đánh bài", "mệt muốn chết" là chuyện thường.
// Phân vân giữa bắt nhầm và bỏ sót thì chọn bắt nhầm, vì bỏ sót là gửi câu đùa cho người đang gặp nạn.

const DAU_THANH = /[\u0300\u0301\u0303\u0309\u0323]/g;
/** Đưa dấu thanh về cuối tiếng, để "dọa" và "doạ" là một. */
const chuanTieng = (t: string) => {
  const s = t.normalize("NFD");
  return s.replace(DAU_THANH, "") + (s.match(DAU_THANH)?.join("") ?? "");
};
const boDau = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");

// Tiếng gõ không dấu được gắn thêm "°", nhờ vậy "bi danh" khớp "bị đánh", còn "bí danh" thì không.
const chuanCau = (cau: string) => ` ${(cau.match(/[\p{L}\p{M}\d]+/gu) ?? []).map((t) => (boDau(t) === t ? `${t}°` : chuanTieng(t))).join(" ")} `;

/** Biến mẫu tiếng Việt thành RegExp. `khongDau: false` là chỉ khớp khi gõ đủ dấu, vì bỏ dấu thì trùng cụm khác. */
const mau = (chu: string, khongDau = true) =>
  new RegExp(
    `(?<= )${chu.replace(/\p{L}+/gu, (t) => {
      const coDau = boDau(t) !== t;
      return coDau ? (khongDau ? `(?:${chuanTieng(t)}|${boDau(t)}°)` : chuanTieng(t)) : `${t}°`;
    })}(?= )`,
    "u",
  );

const NGUOI =
  "(chồng|ổng|bả|ảnh|chồng cũ|vợ|vợ cũ|ba|bố|cha|má|mẹ|dượng|cha dượng|bố dượng|mẹ kế|dì ghẻ|anh trai|anh ta|hắn|nó|người ta|người yêu|người yêu cũ|bạn trai|bạn trai cũ|bạn gái|bồ|bồ cũ)";
const NAN_NHAN = "(mấy mẹ con|(tôi|tui|em|con|mình|tao|cháu|chị|mẹ|má|vợ|bà)(?! (cờ|một ván|số|đề|bài|tôm|cá|gà|rắn|chuột|cầu|đàn)(?= )))";
const CUA = "( em| tôi| tui| con| mình| tao| cháu| chị)?";
const HAY = "( cứ nhậu vô là| nhậu vô là| nhậu về là| hay| thường| cứ| lại| toàn| vẫn| từng| cũng| say rồi| cũng say rồi)?";
// "Bị đánh thức", "bị đánh giá"... và các trò, việc thường ngày.
const VIEC_THUONG =
  "(?! (thức|giá|thuế|lừa|cắp|rơi|rớt|trượt|dấu|bại|đổ|bật|tráo|đồng|bài|bạc|cờ|đàn|trống|răng|phấn|son|vần|máy|chữ|giày|cá|bóng|banh|cầu|game|tennis|golf|bi da|lô tô|võ mồm|ghen|vòng|xe|sập|úp|chặn|hụt)(?= ))";
const KHONG = "(không|ko|k|kh|hông|hổng|hong|hok|chẳng|chả|hết|đâu còn|không còn|chẳng còn|chả còn)";

const MAU: RegExp[] = [
  // Bạo lực
  mau(`bị${HAY} đánh${VIEC_THUONG}`),
  mau(`bị( [^ ]+){1,5} đánh${VIEC_THUONG}`),
  mau(`bị ${NGUOI}${HAY} (đập|tát|đấm|đạp|bóp cổ)`),
  mau(`${NGUOI}${CUA}${HAY} (đánh|tát|đấm|bóp cổ) ${NAN_NHAN}`),
  mau(`lôi ${NAN_NHAN} ra đánh`),
  mau(`sợ ${NGUOI}${CUA} đánh${VIEC_THUONG}`),
  mau("đánh đập"),
  mau("bạo hành", false),
  mau(`bị( ${NGUOI})? bạo hành`),
  mau("bạo (hành|lực) (gia đình|học đường)"),
  mau("bị bạo lực"),
  mau(`bị( ${NGUOI})? (đe dọa|dọa|dọa nạt|hành hạ|ngược đãi)`),
  mau("(dọa|đòi) (giết|chém)"),
  mau("(bị|từng bị)( [^ ]+)? (xâm hại|hiếp|hiếp dâm|cưỡng hiếp|cưỡng bức)"),
  // Tuyệt vọng
  mau(`${KHONG} (muốn|thiết|thiết tha) sống(?! (thiếu|ảo|vội|ở|xa|chung|với|gần|một mình|tại|cùng)(?= ))`),
  mau("chán sống", false),
  /(?<= )(?<! (?:tieng|nghe|ngam|nhin|xem|nhung|ngon|duoi|tren|theo)° )chan° song°(?= )/u, // không dấu thì cũng là "chân sóng"
  mau(`sống ${KHONG} nổi( nữa)?(?= $)`),
  mau("(chỉ|cũng|đã|từng|lúc nào cũng|nhiều lúc|không ít lần) muốn chết(?! (đi được|cười|vì quê|vì mắc cỡ|vì ngại)(?= ))"),
  mau(
    "(?<!(thương|nhớ|yêu|cưng|mê|ghét|giận|chọc|làm|cười) )(em|tôi|tui|con|mình|tao|cháu) muốn chết(?! (đi được|cười|mệt|đói|vì quê|vì mắc cỡ|vì ngại)(?= ))",
  ),
  mau("muốn chết (cho xong|cho rồi|quách|phứt|đi cho)"),
  mau("nghĩ (tới|đến|về) (cái chết|chuyện chết)"),
  mau("tìm (tới|đến) cái chết"),
  mau("(ước gì|ước|giá mà|phải chi)( [^ ]+){0,3} chết (đi|quách|cho rồi)"),
  mau(`${KHONG}( còn)?( [^ ]+)? (lý do|lí do|động lực|lẽ)( gì| nào)? (để )?sống`),
  mau("nghĩ quẩn"),
  mau("(cuộc sống|cuộc đời|sống) vô nghĩa"),
  mau(`${KHONG} (còn )?thiết gì`),
  mau(`${KHONG} muốn (tồn tại|tiếp tục sống)`),
  mau("(định|muốn|tính) nhảy (xuống|sông)"),
  mau("muốn biến mất khỏi( cuộc| thế)? (đời|giới)"),
  mau("thuốc( ngủ| sâu| rầy)? tự tử"),
  mau("(tự tử|tự vẫn|tự hại|tự làm hại|treo cổ)", false),
  // Gõ không dấu thì "tu tu" cũng là "từ từ": chỉ bỏ qua khi đi với các chữ hay đứng cạnh "từ từ".
  mau("(muốn|định|đòi|từng|tính|nghĩ|ý|dọa)( [^ ]+){0,3} tự tử"),
  /(?<= )(?<! (?:cu|di|noi|an|lam|uong|chay|hoc|thi|de|hay|bay|gio|ra|vao|len|ve|nho)° )tu° tu°(?! (?:thoi|roi|ma|da|nha|nghen|tung|hay|lam|di|hieu|quen)°)(?= )/u,
  mau("(tự sát|quyên sinh|nhảy lầu|rạch tay|tự cắt tay|cắt cổ tay|cứa tay)"),
  mau("(tự )?(làm đau|hành hạ|làm hại) (bản thân|chính mình)"),
  mau("tự làm đau( mình)?"),
  mau("(kết thúc|chấm dứt|kết liễu) (cuộc đời|cuộc sống|mạng sống|đời mình)"),
];

export function laChuyenNang(chuyen: string): boolean {
  // Xuống dòng không ngắt câu, vì trên điện thoại hay bị xuống dòng giữa chừng.
  const cau = chuyen
    .normalize("NFC")
    .toLowerCase()
    .split(/[.,;:!?…]+/)
    .map(chuanCau);
  return cau.some((c) => MAU.some((m) => m.test(c)));
}
