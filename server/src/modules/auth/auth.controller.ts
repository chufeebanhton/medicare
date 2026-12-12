import type { AuthService } from "./auth.service.js";
import { parseLoginInput, parseRegisterInput } from "./auth.schema.js";
import type { HttpResponse } from "../../infrastructure/http/route.types.js";

export class AuthController {
    constructor(
        private readonly authService: AuthService,
    ) {}

    login = async (body: unknown): Promise<HttpResponse> => {
        const input = parseLoginInput(body);
        const result = await this.authService.login(input);
        return {
            statusCode: 200,
            body: {
                status: "success",
                message: "Login successful",
                data: result,
            },
        };
    };

    register = async (body: unknown): Promise<HttpResponse> => {
        const input = parseRegisterInput(body);
        const result = await this.authService.register(input);

        return {
            statusCode: 201,
            body: {
                status: "success",
                message: "Registration successful",
                data: result,
            },
        };
    };
}
