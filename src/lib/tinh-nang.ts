// Cờ bật tắt tính năng. scripts/kho.mjs chạy thẳng file này bằng Node, nên không import theo “@/”.

/**
 * Nhà có tang: TẠM ẨN (D-35). Người dùng cuối không được biết tính năng này tồn tại.
 * Mở lại: đổi thành true, rồi làm nốt G1-14 trong tasks/todo.md và các tiêu chí gắn nhãn [TẠM HOÃN].
 * Riêng cờ này chỉ mở API và nhóm câu “tg”. Công tắc và màu trang chưa được viết.
 */
export const NHA_CO_TANG: boolean = false;
