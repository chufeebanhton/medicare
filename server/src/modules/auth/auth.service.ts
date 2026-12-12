
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

import { AppError } from "../../shared/errors/AppError.js";
import { AuthRepository } from "./auth.repository.js";

import type {
    LoginInput,
    RegisterInput,
    AuthUser,
    AuthResult,
} from "./auth.types.js";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const hash = await scryptAsync(password, salt, 64) as Buffer;

    return `${salt}:${hash.toString("hex")}`;
}

async function verifyPassword(
    password: string,
    passwordHash: string
): Promise<boolean> {
    const [salt, storedHashHex] = passwordHash.split(":");

    if (!salt || !storedHashHex) {
        return false;
    }

    const storedHash = Buffer.from(storedHashHex, "hex");
    const calculatedHash = await scryptAsync(password, salt, 64) as Buffer;

    return (
        storedHash.length === calculatedHash.length &&
        timingSafeEqual(storedHash, calculatedHash)
    );
}

export class AuthService {
    static async login(input: LoginInput): Promise<AuthResult> {
        const email = input.email.trim().toLowerCase();
        const account = await AuthRepository.findByEmail(email);

        if (!account) {
            throw new AppError("Invalid email or password", 401);
        }

        const validPassword = await verifyPassword(
            input.password,
            account.passwordHash
        );

        if (!validPassword) {
            throw new AppError("Invalid email or password", 401);
        }

        return {
            user: {
                id: account.id,
                fullName: account.fullName,
                email: account.email,
            },
            accessToken: null,
        };
    }

    static async register(input: RegisterInput): Promise<AuthUser> {
        const email = input.email.trim().toLowerCase();
        const fullName = input.fullName.trim();
        const exists = await AuthRepository.existsByEmail(email);

        if (exists) {
            throw new AppError("Email already exists", 409);
        }

        const passwordHash = await hashPassword(input.password);
        const account = await AuthRepository.create({
            fullName,
            email,
            passwordHash,
        });

        return {
            id: account.id,
            fullName: account.fullName,
            email: account.email,
        };
    }
}
