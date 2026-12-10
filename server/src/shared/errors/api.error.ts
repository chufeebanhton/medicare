import { ERROR_HTTP_STATUS, ErrorCode } from "./error.codes.js";

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = ERROR_HTTP_STATUS[code];

    Object.setPrototypeOf(this, new.target.prototype);
  }
}