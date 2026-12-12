
import {
    createHash,
    randomBytes,
    scrypt,
    timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

import { AppError } from "../../shared/errors/AppError.js";
import type { AccessTokenRepository } from "./accessToken.repository.js";
import { AuthRepository } from "./auth.repository.js";

import type {
    LoginInput,
    RegisterInput,
    AuthUser,
    AuthResult,
} from "./auth.types.js";

const scryptAsync = promisify(scrypt);
const ACCESS_TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;
const TEST_ACCESS_TOKEN_PREFIX = "test-token-";

function hashAccessToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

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
    private static accessTokenRepository: AccessTokenRepository | null = null;

    static configureAccessTokenRepository(
        repository: AccessTokenRepository
    ): void {
        this.accessTokenRepository = repository;
    }

    private static getAccessTokenRepository(): AccessTokenRepository {
        if (!this.accessTokenRepository) {
            throw new Error("Access token repository is not configured");
        }

        return this.accessTokenRepository;
    }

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
            await this.getAccessTokenRepository().revokeByUserId(account.id);
            throw new AppError("Invalid email or password", 401);
        }

        const accessToken = `${TEST_ACCESS_TOKEN_PREFIX}${randomBytes(16).toString("hex")}`;
        const tokenHash = hashAccessToken(accessToken);

        await this.getAccessTokenRepository().store(
            tokenHash,
            account.id,
            Date.now() + ACCESS_TOKEN_LIFETIME_MS,
        );

        return {
            user: {
                id: account.id,
                fullName: account.fullName,
                email: account.email,
            },
            accessToken,
        };
    }

    static async findUserIdByAccessToken(
        accessToken: string
    ): Promise<number | null> {
        return this.getAccessTokenRepository().findUserId(
            hashAccessToken(accessToken),
        );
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
