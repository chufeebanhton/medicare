import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import { registerRouters } from "../../routes/index.js";
import { readBody, BodyParserError } from "./bodyParser.js";
import { AppError } from "../../shared/errors/AppError.js";
import { AuthService } from "../../modules/auth/auth.service.js";

import { createAccessTokenMiddleware } from "./middleware/accessToken.middleware.js";

import type {
  HttpMethod,
  HttpResponse,
  RouteDefinition
} from "./route.types.js";

// Đăng ký route một lần khi module được khởi tạo.
const routeGroups = registerRouters();

// Chuyển các RouteGroup thành danh sách endpoint hoàn chỉnh.
const routes: RouteDefinition[] = routeGroups.flatMap(
  (group) => {
    return group.router.map((route) => ({
      ...route,
      path: normalizePath(group.prefix, route.path)
    }));
  }
);

// Kết nối middleware HTTP với AuthService để tra user từ access token.
const requireAccessToken = createAccessTokenMiddleware(
  (token) => AuthService.findUserIdByAccessToken(token),
);

function normalizePath(...parts: string[]): string {
  const path = parts
    .join("/")
    .replace(/\/+/g, "/");

  const normalized = `/${path.replace(/^\/+|\/+$/g, "")}`;

  return normalized === "/" ? "/" : normalized;
}

// Gửi JSON response về client.
function sendJson(
  res: ServerResponse,
  response: HttpResponse
): void {
  if (res.destroyed || res.writableEnded) {
    return;
  }

  if (res.headersSent) {
    res.destroy();
    return;
  }

  const payload = JSON.stringify(response.body ?? null);

  res.writeHead(response.statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(payload);
}

// Tạo response lỗi theo một format thống nhất.
function sendError(
  res: ServerResponse,
  statusCode: number,
  message: string
): void {
  sendJson(res, {
    statusCode,
    body: {
      status: "error",
      message
    }
  });
}

// Dispatcher nhận và điều phối HTTP request.
export async function dispatchRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  try {
    // 1. Lấy HTTP method.
    const method = req.method?.toUpperCase();

    if (!method) {
      sendError(res, 400, "Invalid HTTP method");
      return;
    }

    // 2. Lấy pathname, bỏ qua query string.
    let pathname: string;

    try {
      pathname = normalizePath(
        new URL(
          req.url ?? "/",
          "http://localhost"
        ).pathname
      );
    } catch {
      sendError(res, 400, "Invalid request URL");
      return;
    }

    // 3. Tìm các route có pathname phù hợp.
    const matchedRoutes = routes.filter(
      (route) => route.path === pathname
    );
    if (matchedRoutes.length === 0) {
      sendError(res, 404, "Route not found");
      return;
    }

    // 4. Kiểm tra HTTP method.
    const route = matchedRoutes.find(
      (item) => item.method === method
    );

    if (!route) {
      const allowedMethods = [
        ...new Set(matchedRoutes.map((item) => item.method))
      ];

      res.setHeader("Allow", allowedMethods.join(", "));

      sendError(res, 405, "Method not allowed");
      return;
    }
    
    // Kiểm tra xem router có bật bảo vệ accesstoken không?
    if (route.authRequired) {
      const authenticatedContext = await requireAccessToken(req);
      console.log("[Auth Context]:", authenticatedContext);
    }

    // 5. Đọc request body nếu cần.
    let body: unknown = null;

    const methodsWithBody: HttpMethod[] = [
      "POST",
      "PUT",
      "PATCH"
    ];

    if (methodsWithBody.includes(route.method)) {
      body = await readBody(req);
    }

    // 6. Gọi Controller thông qua RouteHandler.
    const response = await route.handler(body, req);

    // 7. Gửi kết quả về client.
    sendJson(res, response);

  } catch (error) {
    if (error instanceof AppError) {
      sendError(res, error.statusCode, error.message);
      return;
    }

    // Lỗi phát sinh từ Body Parser.
    if (error instanceof BodyParserError) {
      sendError(res, error.statusCode, error.message);
      return;
    }

    // Lỗi không dự kiến: ghi log phía server.
    console.error("[Dispatcher Error]:", error);

    sendError(res, 500, "Internal server error");
  }
}