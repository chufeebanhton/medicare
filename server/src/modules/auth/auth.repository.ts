import type { AuthRecord } from "./auth.types.js";

export interface AuthRepository {
  findByEmail(email: string): Promise<AuthRecord | null>;
  findById(id: number): Promise<AuthRecord | null>;
  existsByEmail(email: string): Promise<boolean>;
  create(data: Omit<AuthRecord, "id">): Promise<AuthRecord>;
}
