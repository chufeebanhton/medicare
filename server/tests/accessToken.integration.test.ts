import { createServer } from "node:http";
import type { Server } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { InMemoryAuthRepository } from "../src/infrastructure/adapters/state/auth.state.js";
import { InMemoryAccessTokenRepository } from "../src/infrastructure/adapters/state/accessToken.state.js";
import { createApp } from "../src/app.js";
import { mockAuthRecords } from "../src/infrastructure/adapters/data/mock.data.js";

describe("access token HTTP flow", () => {
  let server: Server;
  let servers: Server[];
  let baseUrl: string;

  beforeEach(async () => {
    servers = [];
    server = createServer(createApp({
      authRepository: new InMemoryAuthRepository(mockAuthRecords),
      accessTokenRepository: new InMemoryAccessTokenRepository(),
    }));
    servers.push(server);

    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", resolve);
    });

    baseUrl = getBaseUrl(server);
  });

  afterEach(async () => {
    await Promise.all(servers.map(closeServer));
  });

  it("returns an access token after successful login", async () => {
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
  });

  it("uses the login token to access the protected health check", async () => {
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
    const response = await fetch(
      `${baseUrl}/api/v1/health/check`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.data.accessToken}`,
        },
      },
    );

    expect(loginResponse.status).toBe(200);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toBe("OK");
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

  it("keeps injected repositories isolated between app instances", async () => {
    const otherServer = createServer(createApp({
      authRepository: new InMemoryAuthRepository(mockAuthRecords),
      accessTokenRepository: new InMemoryAccessTokenRepository(),
    }));
    servers.push(otherServer);

    await new Promise<void>((resolve) => {
      otherServer.listen(0, "127.0.0.1", resolve);
    });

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
    const isolatedResponse = await fetch(
      `${getBaseUrl(otherServer)}/api/v1/health/check`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.data.accessToken}`,
        },
      },
    );

    expect(loginResponse.status).toBe(200);
    expect(isolatedResponse.status).toBe(401);
  });
});

function getBaseUrl(server: Server): string {
  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("Test HTTP server did not bind to a TCP port");
  }

  return `http://127.0.0.1:${address.port}`;
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}
