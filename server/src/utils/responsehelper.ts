import type { ServerResponse } from "node:http";

export function sendSuccess(
  res: ServerResponse,
  data: unknown,
  message = "Success",
  statusCode = 200
) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify({
    status: "success",
    message,
    data,
    meta: {
      timestamp: new Date().toISOString()
    }
  }));
}

export function sendError(
  res: ServerResponse,
  code: string,
  message: string,
  statusCode = 400
) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify({
    error: {
      code,
      message,
      fieldErrors: [],
      requestId: null
    }
  }));
}