import { afterEach, describe, expect, it, vi } from "vitest";

import { login } from "../src/features/auth/authApi";

describe("login", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("posts phone and password to the auth endpoint", async () => {
        const fetchMock = vi.fn().mockResolvedValue(new Response(
            JSON.stringify({
                status: "success",
                data: { id: "pat-001" },
            }),
            { status: 200 },
        ));
        vi.stubGlobal("fetch", fetchMock);

        await expect(login("0901234567", "secret123"))
            .resolves.toBeUndefined();

        expect(fetchMock).toHaveBeenCalledWith("/api/v1/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone: "0901234567", password: "secret123" }),
        });
    });

    it("surfaces API errors for invalid credentials", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
            JSON.stringify({
                error: {
                    code: "INVALID_CREDENTIALS",
                    message: "Số điện thoại hoặc mật khẩu không đúng",
                },
            }),
            { status: 401 },
        )));

        await expect(login("0901234567", "wrong"))
            .rejects.toMatchObject({
                name: "LoginApiError",
                code: "INVALID_CREDENTIALS",
                message: "Số điện thoại hoặc mật khẩu không đúng",
            });
    });
});
