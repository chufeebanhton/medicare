import { AppError } from "../../shared/errors/AppError.js";
import type { LoginInput, RegisterInput } from "./auth.types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseLoginInput(body: unknown): LoginInput {
  if (!isRecord(body)) {
    throw new AppError("Invalid login body", 400);
  }

  const email = body.email;
  const password = body.password;

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.trim().length === 0 ||
    password.length === 0
  ) {
    throw new AppError("Email and password are required", 400);
  }

  if (!email.includes("@")) {
    throw new AppError("Invalid email", 400);
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
}

export function parseRegisterInput(body: unknown): RegisterInput {
  if (!isRecord(body)) {
    throw new AppError("Invalid registration body", 400);
  }

  const fullName = body.fullName;
  const email = body.email;
  const password = body.password;

  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    fullName.trim().length === 0 ||
    email.trim().length === 0 ||
    password.length === 0
  ) {
    throw new AppError("Full name, email and password are required", 400);
  }

  if (!email.includes("@")) {
    throw new AppError("Invalid email", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  return {
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    password,
  };
}