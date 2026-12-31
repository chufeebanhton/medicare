// doctorId lấy từ query string nên đầu vào ban đầu là chuỗi hoặc null/undefined.
// Hợp đồng yêu cầu số nguyên dương; hàm chỉ kiểm tra và trả về true/false.
export function queryValidate(doctorId: unknown): boolean {
    if (typeof doctorId !== "string") return false;

    const value = doctorId.trim();
    if (!/^\d+$/.test(value)) return false;

    const parsedId = Number(value);
    return Number.isSafeInteger(parsedId) && parsedId >= 1;
}
