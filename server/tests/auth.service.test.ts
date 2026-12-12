import { describe, expect, it } from "vitest";

import { AuthRepository } from "../src/modules/auth/auth.repository.js";
import { AuthService } from "../src/modules/auth/auth.service.js";
import { mockAuthRecords } from "../src/infrastructure/database/mockData.js";

describe("AuthService", () => {
  it("logs in with seeded mock data", async () => {
    AuthRepository.seed(mockAuthRecords);

    const result = await AuthService.login({
      email: "patient@medicare.local",
      password: "secret123",
    });

    expect(result.user.fullName).toBe("Nguyen Van A");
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
    AuthRepository.clear();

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

  it("rejects duplicate emails", async () => {
    AuthRepository.clear();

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
