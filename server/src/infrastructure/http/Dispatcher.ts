import { IncomingMessage, ServerResponse } from "node:http";
//////// types in http
import type {
    RouteGroup,
    HttpMethod,
} from "../../routes/types/route.type.js";
import { findRoute, normalizePath } from "./routeMatcher.js";
//////// response hepler
import { ApiError, errorMap, sendError, sendSuccess } from "../../shared/responseHepler/index.js";

const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

export class Dispatcher {
    constructor(readonly routes: Map<string, RouteGroup>) {}

    async distributing(req: IncomingMessage, res: ServerResponse): Promise<void> {
        try {
            await this.dispatchRequest(req, res);
        } catch (error) {
            this.handleError(error, res);
        }
    }

    private async dispatchRequest( // xử lý chính một request sau khi distributing() nhận được nó
        req: IncomingMessage,
        res: ServerResponse,
    ): Promise<void> {
        const method = this.getMethod(req);
        const pathname = this.getPathname(req);
        const match = findRoute(this.routes, method, pathname);

        if (!match) { // Chốt một, chặn ROUTE không hợp lệ
            throw new ApiError("ROUTE_NOT_FOUND");
        }

        const { route, params } = match;

        // Route public bỏ qua verifier; route được bảo vệ phải xác thực trước khi đọc body/gọi handler.
        if (route.authRequired) {
            const authorization = req.headers.authorization;
            if (!authorization) throw new ApiError("UNAUTHORIZED_HEADER")
            const [scheme, token] = authorization.split(" ");
            if (scheme !== "Bearer" || !token) throw new ApiError("UNAUTHORIZED_HEADER")
        }

        // Chỉ đọc JSON body cho các method thường nhận dữ liệu từ client.
        let body: unknown = null;

        const methodsWithBody: HttpMethod[] = ["POST", "PUT", "PATCH"];
        if (methodsWithBody.includes(route.method)) {
            body = await this.readBody(req);
        }

        // Gọi handler với body đã parse, request gốc và các path params nếu có.
        const result = await route.handler(body, req, params);
        console.log(result);
        // Đóng gói kết quả handler thành success response; dùng status/message mặc định nếu thiếu.
        sendSuccess(
            res,
            result.data,
            result.message ?? "Success",
            result.statusCode ?? 200,
        );
    }

    private getMethod(req: IncomingMessage): string {
        // Chuẩn hóa method để so khớp route không phân biệt chữ hoa/thường.
        const method = req.method?.toUpperCase();
        if (!method) {
            throw new ApiError("METHOD_NOT_ALLOWED");
        }

        return method;
    }

    private getPathname(req: IncomingMessage): string {
        // Lấy riêng pathname từ URL rồi chuẩn hóa slash để route matcher so khớp thống nhất.
        return normalizePath(
            new URL(req.url ?? "/", "http://localhost").pathname,
        );
    }

    private async readBody(req: IncomingMessage): Promise<unknown> {
        // Body parser hiện chỉ nhận JSON; các content type khác bị từ chối.
        const contentType = req.headers["content-type"];

        if (!contentType?.includes("application/json")) {
            throw new ApiError("UNSUPPORTED_MEDIA_TYPE")
        }

        const chunks: Buffer[] = [];
        let totalSize = 0;

        try {
            // Đọc stream theo từng chunk để theo dõi kích thước trước khi ghép toàn bộ body.
            for await (const chunk of req) {
                const buffer = Buffer.isBuffer(chunk)
                    ? chunk
                    : Buffer.from(chunk);

                totalSize += buffer.length;

                if (totalSize > MAX_BODY_SIZE) {
                    throw new ApiError("OVER_SIZE_REQUEST_BODY")
                }

                chunks.push(buffer);
            }
        } catch (error) {
            if (error instanceof ApiError) {
            throw error;
            }

            throw new ApiError('BAD_REQUEST')
        }
        if (totalSize === 0) {
            // Request body rỗng được biểu diễn bằng null cho handler.
            return null;
        }

        // Giải mã bytes thành chuỗi UTF-8 rồi parse JSON; dữ liệu parse vẫn mang kiểu unknown.
        const rawBody = Buffer.concat(chunks).toString("utf-8");

        try {
            return JSON.parse(rawBody);
        } catch {
            throw new ApiError("INVALID_JSON_FORMAT")
        }
    }

    private handleError(
        error: unknown,
        res: ServerResponse,
    ): void {
        // Chỉ dùng mã lỗi có trong errorMap; lỗi lạ được trả dưới dạng lỗi nội bộ 500.
        let code: keyof typeof errorMap = "INTERNAL_SERVER_ERROR";
        if (
            error instanceof ApiError &&
            Object.prototype.hasOwnProperty.call(errorMap, error.code)
        ) {
            code = error.code;
        }
        const mapped = errorMap[code];

        sendError(res, mapped.status, code, mapped.body.message);
    }
}
