// Hiện thay cho mọi lời chúc khi người dùng kể chuyện bạo lực hoặc tuyệt vọng (xem src/lib/do-nang.ts).
// Chữ do chủ dự án duyệt ngày 2026-12-30, không tự sửa. Không hoa, không màu đỏ, không hiệu ứng.
const GOI = "inline-block min-w-11 py-2 text-center font-bold underline underline-offset-4 outline-offset-2 focus-visible:outline-3 focus-visible:outline-muc";

const So = ({ so }: { so: string }) => (
  <a href={`tel:${so}`} className={GOI}>
    {so}
  </a>
);

export default function LoiNhan() {
  return (
    <section className="rounded-lg border-2 border-ke p-4 text-lg leading-relaxed" data-testid="loi-nhan">
      <p>
        Chuyện này nặng quá, mình thương bạn lắm. Khoan nói chuyện chúc Tết nha. Bạn gọi cho một người bạn tin nhất trước nha. Nếu đang bị đánh hay bị đe dọa,
        gọi <So so="113" />, hoặc <So so="117" /> về bạo lực gia đình. Trẻ em gọi <So so="111" />. Cần cấp cứu thì gọi <So so="115" />. Bạn không phải chịu
        chuyện này một mình đâu. Lúc này khó lắm, nhưng vẫn có người muốn nghe và giúp bạn. Đừng bao giờ đánh mất hy vọng vào cuộc sống này nhé!
      </p>
    </section>
  );
}
