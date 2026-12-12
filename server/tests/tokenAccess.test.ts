import { describe, expect, it } from "vitest";

import { InMemoryAccessTokenRepository } from "../src/infrastructure/adapters/state/accessToken.state.js";

describe("InMemoryAccessTokenRepository", () => {
  it("keeps a token valid until its expiry, then removes it", async () => {
    const repository = new InMemoryAccessTokenRepository();
    const tokenHash = "hashed-test-token";
    const userId = 12;
    const issuedAt = 1_800_000_000_000;
    const expiresAt = issuedAt + 24 * 60 * 60 * 1000;

    await repository.store(tokenHash, userId, expiresAt);

    await expect(
      repository.findUserId(tokenHash, expiresAt - 1),
    ).resolves.toBe(userId);
    await expect(
      repository.findUserId(tokenHash, expiresAt),
    ).resolves.toBeNull();
    await expect(
      repository.findUserId(tokenHash, issuedAt),
    ).resolves.toBeNull();
  });

  it("revokes all tokens belonging to a user", async () => {
    const repository = new InMemoryAccessTokenRepository();

    await repository.store("token-a", 1, Date.now() + 60_000);
    await repository.store("token-b", 1, Date.now() + 60_000);
    await repository.store("token-c", 2, Date.now() + 60_000);

    await repository.revokeByUserId(1);

    await expect(repository.findUserId("token-a")).resolves.toBeNull();
    await expect(repository.findUserId("token-b")).resolves.toBeNull();
    await expect(repository.findUserId("token-c")).resolves.toBe(2);
  });
});
