import type { AuthRecord } from "./auth.types.js";

export class AuthRepositoryConflictError extends Error {
  constructor(
    public readonly field: "email" | "phoneNumber",
  ) {
    super(`${field} already exists`);
    this.name = "AuthRepositoryConflictError";
  }
}

export interface AuthRepository {
  findByEmail(email: string): Promise<AuthRecord | null>;
  findById(id: number): Promise<AuthRecord | null>;
  existsByEmail(email: string): Promise<boolean>;
  existsByPhoneNumber(phoneNumber: string): Promise<boolean>;
  create(data: Omit<AuthRecord, "id">): Promise<AuthRecord>;
}
