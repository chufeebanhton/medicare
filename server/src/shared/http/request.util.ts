import type { IncomingMessage } from "node:http";
import { ApiError } from "../errors/api.error.js";
import { ErrorCode } from "../errors/error.codes.js";

const MAX_BODY_BYTES = 1024 * 1024; // Giới hạn 1MB cho mỗi request body

export async function parseJsonBody<T = Record<string, unknown>>(
  req: IncomingMessage
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on("data", (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        req.destroy();
        reject(
          new ApiError(
            ErrorCode.VALIDATION_ERROR,
            "Request payload exceeds 1MB limit"
          )
        );
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const rawBody = Buffer.concat(chunks).toString("utf-8").trim();
      if (!rawBody) {
        resolve({} as T);
        return;
      }

      try {
        const parsed: unknown = JSON.parse(rawBody);
        resolve(parsed as T);
      } catch {
        reject(
          new ApiError(ErrorCode.VALIDATION_ERROR, "Invalid JSON payload")
        );
      }
    });

    req.on("error", () => {
      reject(
        new ApiError(ErrorCode.VALIDATION_ERROR, "Failed to read request body")
      );
    });
  });
}

export function parseCookies(
  cookieHeader: string | undefined
): Record<string, string> {
  if (!cookieHeader) {
    return {};
  }

  const cookies: Record<string, string> = {};
  const pairs = cookieHeader.split(";");

  for (const pair of pairs) {
    const separatorIndex = pair.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = pair.slice(0, separatorIndex).trim();
    const rawValue = pair.slice(separatorIndex + 1).trim();

    if (!key) {
      continue;
    }

    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }

  return cookies;
}

export function parseQueryParams(
  searchParams: URLSearchParams
): Record<string, string> {
  const query: Record<string, string> = {};
  for (const [key, value] of searchParams.entries()) {
    if (!(key in query)) {
      query[key] = value;
    }
  }
  return query;
}