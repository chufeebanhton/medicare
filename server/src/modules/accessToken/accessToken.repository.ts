export interface AccessTokenRepository {
  store(
    tokenHash: string,
    userId: number,
    expiresAt: number,
  ): Promise<void>;
  findUserId(
    tokenHash: string,
    now?: number,
  ): Promise<number | null>;
  revokeByUserId(userId: number): Promise<void>;
}
