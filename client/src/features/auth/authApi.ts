export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
    phoneNumber: string;
    gender: Gender;
    dateOfBirth: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

interface AuthApiResponse {
    status: string;
    message: string;
    data: unknown;
}

const AUTH_API_PATH = "/api/v1/auth";
export const ACCESS_TOKEN_STORAGE_KEY = "medicare.accessToken";

export class AuthApiError extends Error {
    constructor(
        message: string,
        readonly statusCode: number,
    ) {
        super(message);
        this.name = "AuthApiError";
    }
}

export function isGender(value: string): value is Gender {
    return value === "MALE" || value === "FEMALE" || value === "OTHER";
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function parseResponse(value: unknown): AuthApiResponse | null {
    if (
        !isRecord(value) ||
        typeof value.status !== "string" ||
        typeof value.message !== "string" ||
        value.message.trim().length === 0
    ) {
        return null;
    }

    return {
        status: value.status,
        message: value.message,
        data: value.data,
    };
}

async function postAuthRequest(
    endpoint: "login" | "register",
    input: LoginRequest | RegisterRequest,
): Promise<{ response: Response; data: unknown }> {
    let response: Response;

    try {
        response = await fetch(`${AUTH_API_PATH}/${endpoint}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new AuthApiError("Unable to connect to the server", 0);
        }

        throw error;
    }

    let body: unknown;

    try {
        body = await response.json();
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new AuthApiError("The server returned an invalid response", response.status);
        }

        throw error;
    }

    const result = parseResponse(body);
    if (!result) {
        throw new AuthApiError("The server returned an invalid response", response.status);
    }

    if (!response.ok || result.status !== "success") {
        throw new AuthApiError(result.message, response.status);
    }

    return { response, data: result.data };
}

export async function registerAccount(input: RegisterRequest): Promise<void> {
    const { response, data } = await postAuthRequest("register", input);

    if (response.status !== 201) {
        throw new AuthApiError("Unexpected registration response status", response.status);
    }

    if (!isRecord(data)) {
        throw new AuthApiError("The server returned an invalid response", response.status);
    }
}

export async function loginAccount(input: LoginRequest): Promise<string> {
    const { response, data } = await postAuthRequest("login", input);

    if (response.status !== 200) {
        throw new AuthApiError("Unexpected login response status", response.status);
    }

    if (
        !isRecord(data) ||
        typeof data.accessToken !== "string" ||
        data.accessToken.length === 0 ||
        !isRecord(data.user) ||
        typeof data.user.id !== "number" ||
        typeof data.user.fullName !== "string" ||
        typeof data.user.email !== "string"
    ) {
        throw new AuthApiError("The server returned an invalid response", response.status);
    }

    return data.accessToken;
}
