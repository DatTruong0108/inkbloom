import type { Metadata } from "next";
import { maHoa } from "@/lib/thiep";
import ThuLuu from "./ThuLuu";

// TRANG TẠM: thử các cách lưu thiệp trong Zalo trên máy thật. Xóa cả thư mục này ở G1-29.
export const metadata: Metadata = { title: "Thử lưu thiệp" };

const duongDan = `/thiep/${maHoa({ v: 1, nen: "do", tieuDe: "Thử lưu thiệp", dong: ["Lưu được tấm này là chạy"], ky: "Trang thử tạm" })}/anh`;

export default function Trang() {
  return (
    <main className="mx-auto grid max-w-md gap-4 px-5 py-6">
      <h1 className="font-tua text-3xl font-extrabold">Thử lưu thiệp</h1>
      <p>Mở trang này trong Zalo. Thử từng cách, xem trong app Ảnh (Android là Thư viện) có thiệp mới chưa, rồi bấm nút xác nhận ngay dưới cách đó.</p>
      <p>Ở cách 1, hãy chọn “Lưu hình ảnh” trong bảng chia sẻ. Thử xong thì bấm “Chép kết quả” ở cuối trang và gửi lại.</p>
      <ThuLuu duongDan={duongDan} />
    </main>
  );
}
