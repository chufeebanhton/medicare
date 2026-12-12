
import type { IncomingMessage } from "node:http";

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

export interface HttpResponse {
  statusCode: number;
  body: unknown;
}

export type RouteHandler = (
  body: unknown,
  req: IncomingMessage
) => Promise<HttpResponse>;

export interface RouteDefinition {
  method: HttpMethod;
  path: string;
  handler: RouteHandler;
  authRequired?: boolean;
}

export interface RouteGroup {
  prefix: string;
  router: RouteDefinition[];
}
