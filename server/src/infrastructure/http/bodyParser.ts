import type { IncomingMessage } from "node:http";

const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

export class BodyParserError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "BodyParserError";
  }
}

export async function readBody(
  req: IncomingMessage
): Promise<unknown> {
  const contentType = req.headers["content-type"];

  if (!contentType?.includes("application/json")) {
    throw new BodyParserError(
      "Content-Type must be application/json",
      415
    );
  }

  const chunks: Buffer[] = [];
  let totalSize = 0;

  try {
    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk)
        ? chunk
        : Buffer.from(chunk);

      totalSize += buffer.length;

      if (totalSize > MAX_BODY_SIZE) {
        throw new BodyParserError(
          "Request body is too large",
          413
        );
      }

      chunks.push(buffer);
    }
  } catch (error) {
    if (error instanceof BodyParserError) {
      throw error;
    }

    throw new BodyParserError(
      "Unable to read request body",
      400
    );
  }

  if (totalSize === 0) {
    return null;
  }

  const rawBody = Buffer.concat(chunks).toString("utf-8");

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new BodyParserError(
      "Invalid JSON format",
      400
    );
  }
}