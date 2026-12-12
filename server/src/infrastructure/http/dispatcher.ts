import type {
  IncomingMessage,
  ServerResponse
} from "node:http";

import { readBody, BodyParserError } from "./bodyParser.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  createAccessTokenMiddleware,
  type TokenVerifier,
} from "./middleware/accessToken.middleware.js";

import type {
  HttpMethod,
  HttpResponse,
  RouteDefinition,
  RouteGroup,
} from "./route.types.js";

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
export function createDispatcher(
  routeGroups: RouteGroup[],
  verifyToken: TokenVerifier,
): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
  const routes: RouteDefinition[] = routeGroups.flatMap(
    (group) => group.router.map((route) => ({
      ...route,
      path: normalizePath(group.prefix, route.path),
    })),
  );
  const requireAccessToken = createAccessTokenMiddleware(verifyToken);

  return async (req, res): Promise<void> => {
    try {
      const method = req.method?.toUpperCase();

      if (!method) {
        sendError(res, 400, "Invalid HTTP method");
        return;
      }

      let pathname: string;

      try {
        pathname = normalizePath(
          new URL(req.url ?? "/", "http://localhost").pathname,
        );
      } catch {
        sendError(res, 400, "Invalid request URL");
        return;
      }

      const matchedRoutes = routes.filter(
        (route) => route.path === pathname,
      );
      if (matchedRoutes.length === 0) {
        sendError(res, 404, "Route not found");
        return;
      }

      const route = matchedRoutes.find(
        (item) => item.method === method,
      );

      if (!route) {
        const allowedMethods = [
          ...new Set(matchedRoutes.map((item) => item.method)),
        ];

        res.setHeader("Allow", allowedMethods.join(", "));

        sendError(res, 405, "Method not allowed");
        return;
      }

      if (route.authRequired) {
        const authenticatedContext = await requireAccessToken(req);
        console.log("[Auth Context]:", authenticatedContext);
      }

      let body: unknown = null;

      const methodsWithBody: HttpMethod[] = [
        "POST",
        "PUT",
        "PATCH",
      ];

      if (methodsWithBody.includes(route.method)) {
        body = await readBody(req);
      }

      const response = await route.handler(body, req);
      sendJson(res, response);
    } catch (error) {
      if (error instanceof AppError) {
        sendError(res, error.statusCode, error.message);
        return;
      }

      if (error instanceof BodyParserError) {
        sendError(res, error.statusCode, error.message);
        return;
      }

      console.error("[Dispatcher Error]:", error);
      sendError(res, 500, "Internal server error");
    }
  };
}