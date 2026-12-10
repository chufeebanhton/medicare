import type { IncomingMessage, ServerResponse } from "node:http";
import { ApiError } from "../errors/api.error.js";
import { ErrorCode } from "../errors/error.codes.js";
import { parseCookies, parseQueryParams } from "./request.util.js";
import { sendError } from "./response.util.js";

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export interface RouteContext {
  req: IncomingMessage;
  res: ServerResponse;
  params: Record<string, string>;
  query: Record<string, string>;
  cookies: Record<string, string>;
}

export type RouteHandler = (ctx: RouteContext) => Promise<void> | void;

interface RouteDefinition {
  method: HttpMethod;
  pattern: RegExp;
  paramNames: string[];
  handler: RouteHandler;
}

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function compileRoutePattern(path: string): {
  pattern: RegExp;
  paramNames: string[];
} {
  const normalized = normalizePathname(path);
  const paramNames: string[] = [];

  const regexSource = normalized
    .split("/")
    .map((segment) => {
      if (segment.startsWith(":")) {
        paramNames.push(segment.slice(1));
        return "([^/]+)";
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");

  return {
    pattern: new RegExp(`^${regexSource}$`),
    paramNames,
  };
}

export class Router {
  private readonly routes: RouteDefinition[] = [];

  public register(
    method: HttpMethod,
    path: string,
    handler: RouteHandler
  ): void {
    const { pattern, paramNames } = compileRoutePattern(path);
    this.routes.push({ method, pattern, paramNames, handler });
  }

  public get(path: string, handler: RouteHandler): void {
    this.register("GET", path, handler);
  }

  public post(path: string, handler: RouteHandler): void {
    this.register("POST", path, handler);
  }

  public patch(path: string, handler: RouteHandler): void {
    this.register("PATCH", path, handler);
  }

  public delete(path: string, handler: RouteHandler): void {
    this.register("DELETE", path, handler);
  }

  public async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    try {
      const method = (req.method ?? "GET").toUpperCase() as HttpMethod;
      const parsedUrl = new URL(
        req.url ?? "/",
        `http://${req.headers.host ?? "localhost"}`
      );
      const pathname = normalizePathname(parsedUrl.pathname);

      for (const route of this.routes) {
        if (route.method !== method) {
          continue;
        }

        const match = route.pattern.exec(pathname);
        if (!match) {
          continue;
        }

        const params: Record<string, string> = {};
        route.paramNames.forEach((name, index) => {
          const rawValue = match[index + 1];
          if (rawValue !== undefined) {
            params[name] = decodeURIComponent(rawValue);
          }
        });

        const context: RouteContext = {
          req,
          res,
          params,
          query: parseQueryParams(parsedUrl.searchParams),
          cookies: parseCookies(req.headers.cookie),
        };

        await route.handler(context);
        return;
      }

      throw new ApiError(
        ErrorCode.NOT_FOUND,
        `Endpoint ${method} ${pathname} not found`
      );
    } catch (error) {
      sendError(res, error);
    }
  }
}