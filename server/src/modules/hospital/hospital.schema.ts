// Hợp đồng cho phép value vắng mặt; nếu có thì query param phải là chuỗi.
export function queryValidate(value: unknown): value is string | undefined {
    return value === undefined || typeof value === "string";
}
