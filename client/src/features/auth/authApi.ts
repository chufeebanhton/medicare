export class LoginApiError extends Error {
    readonly code?: string;

    constructor(message: string, code?: string) {
        super(message);
        this.name = "LoginApiError";
        this.code = code;
    }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

const readResponseBody = async (response: Response): Promise<unknown> => {
    const body = await response.text();

    try {
        const payload: unknown = JSON.parse(body);
        return payload;
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new LoginApiError("Máy chủ trả về dữ liệu không hợp lệ.");
        }

        throw error;
    }
};

export const login = async (phone: string, password: string): Promise<void> => {
    let response: Response;
    try {
        response = await fetch("/api/v1/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ phone, password }),
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new LoginApiError("Không thể kết nối máy chủ. Vui lòng thử lại.");
        }

        throw error;
    }

    const payload = await readResponseBody(response);

    if (!response.ok) {
        const errorBody = isRecord(payload) && isRecord(payload.error)
            ? payload.error
            : null;
        const message = errorBody && typeof errorBody.message === "string"
            ? errorBody.message
            : "Đăng nhập thất bại. Vui lòng thử lại.";
        const code = errorBody && typeof errorBody.code === "string"
            ? errorBody.code
            : undefined;

        throw new LoginApiError(message, code);
    }

    if (
        !isRecord(payload)
        || payload.status !== "success"
        || !isRecord(payload.data)
    ) {
        throw new LoginApiError("Phản hồi đăng nhập từ máy chủ không hợp lệ.");
    }
};
