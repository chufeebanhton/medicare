import { AuthService } from "./auth.service.js";
import { parseLoginInput, parseRegisterInput } from "./auth.schema.js";
import type { HttpResponse } from "../../infrastructure/http/route.types.js";

export class AuthController {
    static async login(body: unknown): Promise<HttpResponse> {
        const input = parseLoginInput(body);
        const result = await AuthService.login(input);
        return {
            statusCode: 200,
            body: {
                status: "success",
                message: "Login successful",
                data: result,
            },
        };
    }

    static async register(body: unknown): Promise<HttpResponse> {
        const input = parseRegisterInput(body);
        const result = await AuthService.register(input);

        return {
            statusCode: 201,
            body: {
                status: "success",
                message: "Registration successful",
                data: result,
            },
        };
    }
}
