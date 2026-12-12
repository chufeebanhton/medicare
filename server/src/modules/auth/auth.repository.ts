
import type { AuthRecord } from "./auth.types.js";

export class AuthRepository {
    private static users: AuthRecord[] = [];

    static seed(records: AuthRecord[]): void {
        this.users = records.map(record => ({ ...record }));
    }

    // Find account by email
    static async findByEmail(
        email: string
    ): Promise<AuthRecord | null> {
        return (
            this.users.find(user => user.email === email) ?? null
        );
    }

    // Find account by ID
    static async findById(
        id: number
    ): Promise<AuthRecord | null> {
        return (
            this.users.find(user => user.id === id) ?? null
        );
    }

    // Check whether email already exists
    static async existsByEmail(
        email: string
    ): Promise<boolean> {
        return this.users.some(user => user.email === email);
    }

    // Create new account
    static async create(
        data: Omit<AuthRecord, "id">
    ): Promise<AuthRecord> {
        const user: AuthRecord = {
            id: this.users.length + 1,
            ...data,
        };

        this.users.push(user);

        return user;
    }

    static clear(): void {
        this.users = [];
    }
}
