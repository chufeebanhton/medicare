import { beforeEach, describe, expect, it } from "vitest";

import { InMemoryAuthRepository } from "../src/infrastructure/adapters/state/auth.state.js";
import { InMemoryAccessTokenRepository } from "../src/infrastructure/adapters/state/accessToken.state.js";
import { AccessTokenService } from "../src/modules/accessToken/accessToken.service.js";
import { AuthService } from "../src/modules/auth/auth.service.js";
import { mockAuthRecords } from "../src/infrastructure/adapters/data/mock.data.js";

describe("AuthService", () => {
  let authRepository: InMemoryAuthRepository;
  let tokenRepository: InMemoryAccessTokenRepository;
  let authService: AuthService;
  let accessTokenService: AccessTokenService;

  beforeEach(() => {
    authRepository = new InMemoryAuthRepository(mockAuthRecords);
    tokenRepository = new InMemoryAccessTokenRepository();
    accessTokenService = new AccessTokenService(tokenRepository);
    authService = new AuthService(authRepository, accessTokenService);
  });

  it("logs in with seeded mock data", async () => {
    const result = await authService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    expect(result.user.fullName).toBe("Nguyen Van A");
    expect(result.accessToken).toMatch(/^test-token-[a-f0-9]{32}$/);
    await expect(
      accessTokenService.verify(result.accessToken),
    ).resolves.toBe(result.user.id);
  });

  it("keeps multiple login tokens active for the same account", async () => {
    const first = await authService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });
    const second = await authService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    expect(first.accessToken).not.toBe(second.accessToken);
    await expect(
      accessTokenService.verify(first.accessToken),
    ).resolves.toBe(first.user.id);
    await expect(
      accessTokenService.verify(second.accessToken),
    ).resolves.toBe(second.user.id);
  });

  it("registers and logs in with the same credentials", async () => {
    authRepository.clear();

    const user = await authService.register({
      fullName: "Test User",
      email: "Test@Example.com",
      password: "secret123",
    });

    expect(user.email).toBe("test@example.com");

    const result = await authService.login({
      email: " TEST@example.com ",
      password: "secret123",
    });

    expect(result.user.id).toBe(user.id);
    expect(result.user.email).toBe("test@example.com");
  });

  it("rejects wrong passwords", async () => {
    await authService.register({
      fullName: "Test User",
      email: "test@example.com",
      password: "secret123",
    });

    await expect(
      authService.login({
        email: "test@example.com",
        password: "wrong-password",
      }),
    ).rejects.toThrow("Invalid email or password");
  });

  it("revokes a known user's token after a wrong password", async () => {
    const login = await authService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    await expect(
      authService.login({
        email: "patient@medicare.local",
        password: "wrong-password",
      }),
    ).rejects.toThrow("Invalid email or password");

    await expect(
      accessTokenService.verify(login.accessToken),
    ).resolves.toBeNull();
  });

  it("rejects duplicate emails", async () => {
    await authService.register({
      fullName: "First User",
      email: "test@example.com",
      password: "secret123",
    });

    await expect(
      authService.register({
        fullName: "Second User",
        email: "TEST@example.com",
        password: "secret456",
      }),
    ).rejects.toThrow("Email already exists");
  });
});