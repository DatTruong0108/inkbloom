// Đọc JSON của AI trong lúc nó còn đang chảy về, phần tử nào viết xong thì lấy ra ngay.

/**
 * Trả một hàm nhận từng mảnh chữ, mỗi lần trả các phần tử vừa trọn của mảng `khoa` ở tầng ngoài cùng.
 * Phần tử không đọc được thì bỏ qua. AI đổi model thì tạo bộ đọc mới, vì model sau viết lại từ đầu.
 */
export function taoBoDoc(khoa: string): (manh: string) => unknown[] {
  let tang = 0; // đang nằm trong bao nhiêu dấu { [
  let trongChuoi = false;
  let sauGachCheo = false;
  let chuoi = ""; // chuỗi gần nhất ở tầng 1, để biết tên khóa
  let trongMang = false; // đang ở trong mảng cần lấy
  let phanTu = "";

  return (manh) => {
    const ra: unknown[] = [];
    const chot = () => {
      const chu = phanTu.trim();
      phanTu = "";
      if (!chu) return;
      try {
        ra.push(JSON.parse(chu));
      } catch {
        return; // phần tử hỏng, đọc tiếp phần tử sau
      }
    };

    for (const k of manh) {
      if (trongChuoi) {
        if (trongMang) phanTu += k;
        else if (tang === 1) chuoi += k;
        if (sauGachCheo) sauGachCheo = false;
        else if (k === "\\") sauGachCheo = true;
        else if (k === '"') {
          trongChuoi = false;
          if (trongMang && tang === 2) chot();
        }
        continue;
      }
      const dong = k === "}" || k === "]";
      if (dong) tang--;
      if (trongMang && tang < 2) {
        chot(); // số hoặc null đứng cuối mảng
        trongMang = false;
      } else if (trongMang && tang === 2 && k === ",") chot();
      else if (trongMang) phanTu += k;

      if (k === '"') {
        trongChuoi = true;
        if (tang === 1) chuoi = k;
      } else if (k === "{" || k === "[") {
        if (k === "[" && tang === 1 && chuoi === JSON.stringify(khoa)) trongMang = true;
        tang++;
      } else if (dong && trongMang && tang === 2) chot();
    }
    return ra;
  };
}
