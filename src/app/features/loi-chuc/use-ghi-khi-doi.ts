import { useLayoutEffect, useRef } from "react";

/**
 * Ghi giá trị vào ô chỉ khi chính giá trị đó đổi, thay cho `value` và `checked` của React.
 *
 * Với `value`, mỗi lần trang vẽ lại React ghi đè ô bằng state. Nếu người dùng vừa gõ hoặc bấm mà React chưa kịp nhận sự kiện
 * thì state còn cũ, nên chữ bị xóa hoặc nút nhảy về lựa chọn cũ.
 * Lúc mới hiện thì không ghi: ô có thể đã có chữ gõ trước khi JavaScript tải xong, nhanBieuMau sẽ nhận phần đó.
 */
export function useGhiKhiDoi(giaTri: string, ghi: (moi: string) => void) {
  const daGhi = useRef(giaTri);
  useLayoutEffect(() => {
    if (daGhi.current === giaTri) return;
    daGhi.current = giaTri;
    ghi(giaTri);
  });
}
