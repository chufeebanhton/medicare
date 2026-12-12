import { beforeEach, describe, expect, it } from "vitest";

import { InMemoryAccessTokenRepository } from "../src/infrastructure/database/tokenAccess.js";
import { AuthRepository } from "../src/modules/auth/auth.repository.js";
import { AuthService } from "../src/modules/auth/auth.service.js";
import { mockAuthRecords } from "../src/infrastructure/database/mockData.js";

describe("AuthService", () => {
  let tokenRepository: InMemoryAccessTokenRepository;

  beforeEach(() => {
    AuthRepository.clear();
    tokenRepository = new InMemoryAccessTokenRepository();
    AuthService.configureAccessTokenRepository(tokenRepository);
  });

  it("logs in with seeded mock data", async () => {
    AuthRepository.seed(mockAuthRecords);

    const result = await AuthService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    expect(result.user.fullName).toBe("Nguyen Van A");
    expect(result.accessToken).toMatch(/^test-token-[a-f0-9]{32}$/);
    await expect(
      AuthService.findUserIdByAccessToken(result.accessToken),
    ).resolves.toBe(result.user.id);
  });

  it("keeps multiple login tokens active for the same account", async () => {
    AuthRepository.seed(mockAuthRecords);

    const first = await AuthService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });
    const second = await AuthService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    expect(first.accessToken).not.toBe(second.accessToken);
    await expect(
      AuthService.findUserIdByAccessToken(first.accessToken),
    ).resolves.toBe(first.user.id);
    await expect(
      AuthService.findUserIdByAccessToken(second.accessToken),
    ).resolves.toBe(second.user.id);
  });

  it("registers and logs in with the same credentials", async () => {
    AuthRepository.clear();

    const user = await AuthService.register({
      fullName: "Test User",
      email: "Test@Example.com",
      password: "secret123",
    });

    expect(user.email).toBe("test@example.com");

    const result = await AuthService.login({
      email: " TEST@example.com ",
      password: "secret123",
    });

    expect(result.user.id).toBe(user.id);
    expect(result.user.email).toBe("test@example.com");
  });

  it("rejects wrong passwords", async () => {
    await AuthService.register({
      fullName: "Test User",
      email: "test@example.com",
      password: "secret123",
    });

    await expect(
      AuthService.login({
        email: "test@example.com",
        password: "wrong-password",
      }),
    ).rejects.toThrow("Invalid email or password");
  });

  it("revokes a known user's token after a wrong password", async () => {
    AuthRepository.seed(mockAuthRecords);
    const login = await AuthService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    await expect(
      AuthService.login({
        email: "patient@medicare.local",
        password: "wrong-password",
      }),
    ).rejects.toThrow("Invalid email or password");

    await expect(
      AuthService.findUserIdByAccessToken(login.accessToken),
    ).resolves.toBeNull();
  });

  it("rejects duplicate emails", async () => {
    await AuthService.register({
      fullName: "First User",
      email: "test@example.com",
      password: "secret123",
    });

    await expect(
      AuthService.register({
        fullName: "Second User",
        email: "TEST@example.com",
        password: "secret456",
      }),
    ).rejects.toThrow("Email already exists");
  });
});