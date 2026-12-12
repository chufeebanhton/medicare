import {
  AuthRepositoryConflictError,
  type AuthRepository,
} from "../../../modules/auth/auth.repository.js";
import type { AuthRecord } from "../../../modules/auth/auth.types.js";

export class InMemoryAuthRepository implements AuthRepository {
  private users: AuthRecord[];

  constructor(records: AuthRecord[] = []) {
    this.users = records.map((record) => ({ ...record }));
  }

  seed(records: AuthRecord[]): void {
    this.users = records.map((record) => ({ ...record }));
  }

  async findByEmail(email: string): Promise<AuthRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async findById(id: number): Promise<AuthRecord | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async existsByEmail(email: string): Promise<boolean> {
    return this.users.some((user) => user.email === email);
  }

  async existsByPhoneNumber(phoneNumber: string): Promise<boolean> {
    return this.users.some((user) => user.phoneNumber === phoneNumber);
  }

  async create(data: Omit<AuthRecord, "id">): Promise<AuthRecord> {
    if (this.users.some((user) => user.email === data.email)) {
      throw new AuthRepositoryConflictError("email");
    }

    if (this.users.some((user) => user.phoneNumber === data.phoneNumber)) {
      throw new AuthRepositoryConflictError("phoneNumber");
    }

    const user: AuthRecord = {
      id: this.users.length + 1,
      ...data,
    };

    this.users.push(user);

    return user;
  }

  clear(): void {
    this.users = [];
  }
}
