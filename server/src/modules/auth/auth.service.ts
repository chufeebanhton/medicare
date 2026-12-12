
import {
    randomBytes,
    scrypt,
    timingSafeEqual,
} from "node:crypto";

import { promisify } from "node:util";

import { AppError } from "../../shared/errors/AppError.js";
import type { AccessTokenService } from "../accessToken/accessToken.service.js";
import { AuthRepositoryConflictError } from "./auth.repository.js";
import type { AuthRepository } from "./auth.repository.js";

import type {
    LoginInput,
    RegisterInput,
    AuthRecord,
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
    constructor(
        private readonly repository: AuthRepository,
        private readonly accessTokenService: AccessTokenService,
    ) {}

    async login(input: LoginInput): Promise<AuthResult> {
        const email = input.email.trim().toLowerCase();
        const account = await this.repository.findByEmail(email);

        if (!account) {
            throw new AppError("Invalid email or password", 401);
        }

        const validPassword = await verifyPassword(
            input.password,
            account.passwordHash
        );

        if (!validPassword) {
            await this.accessTokenService.revokeByUserId(account.id);
            throw new AppError("Invalid email or password", 401);
        }

        const accessToken = await this.accessTokenService.issue(account.id);

        return {
            user: {
                id: account.id,
                fullName: account.fullName,
                email: account.email,
                phoneNumber: account.phoneNumber,
                gender: account.gender,
                dateOfBirth: account.dateOfBirth
            },
            accessToken,
        };
    }

    async register(input: RegisterInput): Promise<AuthUser> {
        const email = input.email.trim().toLowerCase();
        const fullName = input.fullName.trim();
        const phoneNumber = input.phoneNumber.trim();
        const exists = await this.repository.existsByEmail(email);

        if (exists) {
            throw new AppError("Email already exists", 409);
        }

        const phoneNumberExists =
            await this.repository.existsByPhoneNumber(phoneNumber);

        if (phoneNumberExists) {
            throw new AppError("Phone number already exists", 409);
        }

        const passwordHash = await hashPassword(input.password);
        let account: AuthRecord;

        try {
            account = await this.repository.create({
                fullName,
                email,
                passwordHash,
                phoneNumber,
                gender: input.gender,
                dateOfBirth: input.dateOfBirth.trim(),
            });
        } catch (error) {
            if (!(error instanceof AuthRepositoryConflictError)) {
                throw error;
            }

            const message = error.field === "email"
                ? "Email already exists"
                : "Phone number already exists";

            throw new AppError(message, 409);
        }

        return {
            id: account.id,
            fullName: account.fullName,
            email: account.email,
            phoneNumber: account.phoneNumber,
            gender: account.gender,
            dateOfBirth: account.dateOfBirth
        };
    }
}
