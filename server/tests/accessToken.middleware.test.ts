import { IncomingMessage } from "node:http";
import { Socket } from "node:net";
import { describe, expect, it, vi } from "vitest";

import { createAccessTokenMiddleware } from "../src/infrastructure/http/middleware/accessToken.middleware.js";

describe("createAccessTokenMiddleware", () => {
  it("rejects requests without a Bearer token before verification", async () => {
    const verifyToken = vi.fn(async () => 1);
    const middleware = createAccessTokenMiddleware(verifyToken);
    const request = new IncomingMessage(new Socket());

    await expect(middleware(request)).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(verifyToken).not.toHaveBeenCalled();
  });

  it("rejects tokens that the verifier does not recognize", async () => {
    const verifyToken = vi.fn(async () => null);
    const middleware = createAccessTokenMiddleware(verifyToken);
    const request = new IncomingMessage(new Socket());
    request.headers.authorization = "Bearer unknown-token";

    await expect(middleware(request)).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(verifyToken).toHaveBeenCalledWith("unknown-token");
  });

  it("returns the authenticated user ID for a valid token", async () => {
    const verifyToken = vi.fn(async () => 12);
    const middleware = createAccessTokenMiddleware(verifyToken);
    const request = new IncomingMessage(new Socket());
    request.headers.authorization = "Bearer valid-token";

    await expect(middleware(request)).resolves.toEqual({ userId: 12 });
  });
});
