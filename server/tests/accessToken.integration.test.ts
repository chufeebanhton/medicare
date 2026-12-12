import { createServer } from "node:http";
import type { Server } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { InMemoryAccessTokenRepository } from "../src/infrastructure/database/tokenAccess.js";
import { dispatchRequest } from "../src/infrastructure/http/dispatcher.js";
import { mockAuthRecords } from "../src/infrastructure/database/mockData.js";
import { AuthRepository } from "../src/modules/auth/auth.repository.js";
import { AuthService } from "../src/modules/auth/auth.service.js";

describe("access token HTTP flow", () => {
  let server: Server;
  let baseUrl: string;

  beforeEach(async () => {
    AuthRepository.seed(mockAuthRecords);
    AuthService.configureAccessTokenRepository(
      new InMemoryAccessTokenRepository(),
    );

    server = createServer((req, res) => {
      void dispatchRequest(req, res);
    });

    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();

    if (!address || typeof address === "string") {
      throw new Error("Test HTTP server did not bind to a TCP port");
    }

    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  });

  it("uses the login token to access a protected route", async () => {
    const loginResponse = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "patient@medicare.local",
        password: "secret123",
      }),
    });
    const loginBody = await loginResponse.json() as {
      data: { accessToken: string };
    };

    expect(loginResponse.status).toBe(200);
    expect(loginBody.data.accessToken).toMatch(/^test-token-[a-f0-9]{32}$/);

    const protectedResponse = await fetch(
      `${baseUrl}/api/v1/health/check`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.data.accessToken}`,
        },
      },
    );

    expect(protectedResponse.status).toBe(200);
    await expect(protectedResponse.json()).resolves.toBe("OK");
  });

  it("rejects a protected request with a missing or unknown token", async () => {
    const missingTokenResponse = await fetch(
      `${baseUrl}/api/v1/health/check`,
    );
    const invalidTokenResponse = await fetch(
      `${baseUrl}/api/v1/health/check`,
      {
        headers: { Authorization: "Bearer not-a-token" },
      },
    );

    expect(missingTokenResponse.status).toBe(401);
    expect(invalidTokenResponse.status).toBe(401);
  });
});
