import { describe, it, expect, vi, beforeEach } from "vitest";
import { createAuthorization } from "../src/infrastructure/http/Authorization";
import { IncomingMessage } from "node:http";
import { createHash } from "node:crypto";
import { ApiError } from "../src/shared/responseHepler/index";

const TOKEN = "a".repeat(64);

const fakeRequest = (cookie?: string) =>
  ({ headers: { cookie } }) as unknown as IncomingMessage;

describe("verifySessionCookie", () => {
  it("returns userId for a valid session among other cookies", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 0 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    const result = await verify(fakeRequest(`theme=dark; session=${TOKEN}`));

    expect(result.userId).toBe(32);
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("looks up the hash, not the raw token", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 0 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    const result = await verify(fakeRequest(`theme=dark; session=${TOKEN}`));
    const hash = createHash("sha256").update(TOKEN).digest("hex");

    expect(result.userId).toBe(32);
    expect(query).toHaveBeenCalledTimes(2);
    expect(result).toHaveProperty("sessionId");
    expect(result).toHaveProperty("tokenId");
    expect(result.sessionId).toEqual(hash);
    expect(result.tokenId).toEqual(hash);
    expect(query).toHaveBeenNthCalledWith(1, expect.any(String), [hash]);
  });

  it("accepts a valid session with BigInt flags", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0n, revoked: 0n }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    const result = await verify(fakeRequest(`theme=dark; session=${TOKEN}`));

    expect(result.userId).toBe(32);
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("rejects an expired session with BigInt flags", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 1n, revoked: 0n }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow("TOKEN_EXPIRED");

    expect(query).toHaveBeenCalledTimes(1);
  });

  it("rejects a revoked session with BigInt flags", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0n, revoked: 1n }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow("UNAUTHORIZED");

    expect(query).toHaveBeenCalledTimes(1);
  });

  it("rejects when there is no session cookie", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 0 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() => verify(fakeRequest(`theme=dark`))).rejects.toThrow(
      "UNAUTHORIZED_HEADER",
    );
    expect(query).not.toHaveBeenCalled();
  });

  it("rejects a token that is not 64 characters", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 0 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${"a".repeat(60)}`)),
    ).rejects.toThrow("UNAUTHORIZED_HEADER");
    expect(query).not.toHaveBeenCalled();
  });

  it("rejects an unknown token", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([undefined])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow("INVALID_TOKEN");
    expect(query).toHaveBeenCalledOnce();
  });

  it("rejects an expired session", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 1, revoked: 0 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow("TOKEN_EXPIRED");
    expect(query).toHaveBeenCalledOnce();
  });

  it("rejects a revoked session", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 1 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow(new ApiError("UNAUTHORIZED"));
    expect(query).toHaveBeenCalledOnce();
  });

  it("reject no Cookie header", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 1 }])
      .mockResolvedValueOnce([{ id: 32 }]);
    const verify = createAuthorization({ query } as any);

    await expect(() => verify(fakeRequest())).rejects.toThrow(
      "UNAUTHORIZED_HEADER",
    );
    expect(query).not.toHaveBeenCalled();
  });

  it("reject found no user match session", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce([{ userId: 32, expired: 0, revoked: 0 }])
      .mockResolvedValueOnce([undefined]);
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow("UNAUTHORIZED_USER");
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("the database throws", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const query = vi.fn().mockRejectedValueOnce(new Error("connection lost"));
    const verify = createAuthorization({ query } as any);

    await expect(() =>
      verify(fakeRequest(`theme=dark; session=${TOKEN}`)),
    ).rejects.toThrow("DB_QUERY_FAIL");

    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
