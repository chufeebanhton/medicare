import { ErrorCode } from "./error.map.js";
export class ApiError extends Error {
    constructor(
        public readonly code: ErrorCode,
    ) {
        super(code);
        this.name = "AppError";
    }
}