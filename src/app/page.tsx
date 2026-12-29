import Image from "next/image";
import { maHoa } from "@/lib/thiep";

// Trang tạm để biết dự án chạy được. Việc G1-09 trong tasks/todo.md sẽ thay trang này.
const mau = maHoa({
  v: 1,
  nen: "do",
  tieuDe: "Xuân lại lại",
  dong: ["Xuân đi xuân lại lại về", "Mong cho ai cũng có quê để về"],
  ky: "Thiệp chạy thử",
});

export default function Home() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-5 bg-mai px-5 py-10">
      <Image src="/icons/icon-192.png" width={96} height={96} alt="Logo Xuân lại lại" className="rounded-3xl" />
      <h1 className="font-tua text-4xl font-extrabold leading-tight">Những ngày Xuân đi, Xuân lại lại</h1>
      <p>Dự án đã chạy. Việc tiếp theo nằm ở tasks/todo.md.</p>
      <a className="font-semibold underline" href={`/thiep/${mau}/anh`}>
        Xem thiệp chạy thử
      </a>
    </main>
  );
}
