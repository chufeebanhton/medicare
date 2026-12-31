import type { ServerResponse } from "node:http";
import { sendJson } from "./write.json.js";

interface SuccessResponse<T> {
  status: "success";
  message: string;
  data: T;
  meta: ResponseMeta;
}

interface ResponseMeta {
  timestamp: string;
  page?: number;
  limit?: number;
  total?: number;
}

interface ErrorResponse {
  status: "error";
  message: string;
  error: {
    code: string;
  };
  meta: {
    timestamp: string;
  };
}

export function sendSuccess<T>(
  res: ServerResponse,
  data: T,
  message = "Success",
  statusCode = 200,
  responseMeta?: Record<string, number>,
): void {
  const body: SuccessResponse<T> = {
    status: "success",
    message,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...responseMeta,
    },
  };

  sendJson(res, statusCode, body);
}

export function sendError(
  res: ServerResponse,
  statusCode: number,
  code: string,
  message: string,
): void {
  const body: ErrorResponse = {
    status: "error",
    message,
    error: { code },
    meta: {
      timestamp: new Date().toISOString(),
    },
  };

  sendJson(res, statusCode, body);
}
