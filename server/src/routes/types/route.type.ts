import type { IncomingMessage } from "node:http";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export interface HttpResponse<T = unknown> {
  statusCode?: number;
  message?: string;
  data: T;
  header?: Record<string, string>;
  meta?: Record<string, number>;
}

export type RouteParams = Record<string, string>;

export interface AuthContext {
  userId: number;
  sessionId: string;
  tokenId: string;
}

export type RouteHandler = (
  body: unknown,
  req: IncomingMessage,
  params?: RouteParams,
  authContext?: AuthContext,
) => Promise<HttpResponse> | HttpResponse;

export interface RouteDefinition {
  method: HttpMethod;
  // Segment bắt đầu bằng : được xem là tham số, ví dụ /doctors/:doctorId.
  path: string;
  handler: RouteHandler;
  authRequired?: boolean;
}

export interface RouteGroup {
  prefix: string;
  router: RouteDefinition[];
}
