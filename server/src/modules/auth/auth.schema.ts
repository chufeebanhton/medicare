import { AppError } from "../../shared/errors/AppError.js";
import type { Gender, LoginInput, RegisterInput } from "./auth.types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isGender(value: string): value is Gender {
  return value === "MALE" || value === "FEMALE" || value === "OTHER";
}

function getTodayDate(): string {
  const now = new Date();

  return [
    String(now.getFullYear()).padStart(4, "0"),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function isValidDateOfBirth(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];

  if (!daysInMonth || day < 1 || day > daysInMonth) {
    return false;
  }

  return true;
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
  const phoneNumber = body.phoneNumber;
  const gender = body.gender;
  const dateOfBirth = body.dateOfBirth;
  const normalizedPhoneNumber =
    typeof phoneNumber === "string" ? phoneNumber.trim() : "";
  const normalizedGender =
    typeof gender === "string" ? gender.trim() : "";
  const normalizedDateOfBirth =
    typeof dateOfBirth === "string" ? dateOfBirth.trim() : "";

  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    typeof phoneNumber !== "string" ||
    typeof gender !== "string" ||
    typeof dateOfBirth !== "string" ||
    fullName.trim().length === 0 ||
    email.trim().length === 0 ||
    password.length === 0 ||
    normalizedPhoneNumber.length === 0 ||
    normalizedGender.length === 0 ||
    normalizedDateOfBirth.length === 0
  ) {
    throw new AppError(
      "Full name, email, password, phone number, gender and date of birth are required",
      400,
    );
  }

  if (!email.includes("@")) {
    throw new AppError("Invalid email", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  if (!/^0\d{9}$/.test(normalizedPhoneNumber)) {
    throw new AppError("Invalid phone number", 400);
  }

  if (!isGender(normalizedGender)) {
    throw new AppError("Invalid gender", 400);
  }

  if (!isValidDateOfBirth(normalizedDateOfBirth)) {
    throw new AppError("Invalid date of birth", 400);
  }

  if (normalizedDateOfBirth > getTodayDate()) {
    throw new AppError("Date of birth cannot be in the future", 400);
  }

  return {
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    password,
    phoneNumber: normalizedPhoneNumber,
    gender: normalizedGender,
    dateOfBirth: normalizedDateOfBirth,
  };
}