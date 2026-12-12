import type { AccessTokenRepository } from "../../../modules/accessToken/accessToken.repository.js";

interface StoredToken {
  userId: number;
  expiresAt: number;
}

export class InMemoryAccessTokenRepository implements AccessTokenRepository {
  private readonly tokens = new Map<string, StoredToken>();

  async store(
    tokenHash: string,
    userId: number,
    expiresAt: number,
  ): Promise<void> {
    this.tokens.set(tokenHash, { userId, expiresAt });
  }

  async findUserId(
    tokenHash: string,
    now = Date.now(),
  ): Promise<number | null> {
    const storedToken = this.tokens.get(tokenHash);

    if (!storedToken) {
      return null;
    }

    if (storedToken.expiresAt <= now) {
      this.tokens.delete(tokenHash);
      return null;
    }
    console.log(this.tokens.get(tokenHash));
    return storedToken.userId;
  }

  async revokeByUserId(userId: number): Promise<void> {
    for (const [tokenHash, storedToken] of this.tokens) {
      if (storedToken.userId === userId) {
        this.tokens.delete(tokenHash);
      }
    }
  }

  clear(): void {
    this.tokens.clear();
  }
}