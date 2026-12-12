import { createHash, randomBytes } from "node:crypto";

import type { AccessTokenRepository } from "./accessToken.repository.js";

const ACCESS_TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;
const TEST_ACCESS_TOKEN_PREFIX = "test-token-";

function hashAccessToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export class AccessTokenService {
  constructor(
    private readonly repository: AccessTokenRepository, // Nhận vào một hựp đồng
  ) {}

  async issue(userId: number): Promise<string> { // Tạo và lưu access token
    const token =
      `${TEST_ACCESS_TOKEN_PREFIX}${randomBytes(16).toString("hex")}`;

    await this.repository.store( // Gọi repo để lưu hash
      hashAccessToken(token),
      userId,
      Date.now() + ACCESS_TOKEN_LIFETIME_MS,
    );

    return token; // trả token thô về cho lớp trên
  }

  async verify(token: string): Promise<number | null> {
    return this.repository.findUserId(hashAccessToken(token));
  }

  async revokeByUserId(userId: number): Promise<void> {
    await this.repository.revokeByUserId(userId);
  }
}
