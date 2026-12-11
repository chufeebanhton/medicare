import type { ServerResponse } from "node:http";
import { serverConfig } from "../../config/server.config.js";
import { AppError } from "../errors/app.error.js";
import { ErrorCode } from "../errors/error.codes.js";
import type { ApiResponse } from "../types/common.type.js";

export function sendJson<T>(
  res: ServerResponse,
  statusCode: number,
  payload: ApiResponse<T>,
  extraHeaders: Record<string, string> = {}
): void {
  if (res.writableEnded) {
    return;
  }

  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

export function sendSuccess<T>(
  res: ServerResponse,
  data: T,
  statusCode = 200,
  extraHeaders: Record<string, string> = {}
): void {
  sendJson<T>(res, statusCode, { success: true, data }, extraHeaders);
}

export function sendError(res: ServerResponse, error: unknown): void {
  if (error instanceof AppError) {
    sendJson<never>(res, error.statusCode, {
      success: false,
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  console.error("[Internal Server Error]", error);
  sendJson<never>(res, 500, {
    success: false,
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: "Internal server error",
    },
  });
}

export function buildSessionCookie(sessionId: string): string {
  const attributes = [
    `${serverConfig.sessionCookieName}=${encodeURIComponent(sessionId)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${serverConfig.sessionTtlSeconds}`,
  ];

  if (serverConfig.isProduction) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

export function buildClearSessionCookie(): string {
  const attributes = [
    `${serverConfig.sessionCookieName}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
  ];

  if (serverConfig.isProduction) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}