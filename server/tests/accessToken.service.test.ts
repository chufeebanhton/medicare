import { beforeEach, describe, expect, it } from "vitest";

import { InMemoryAccessTokenRepository } from "../src/infrastructure/adapters/state/accessToken.state.js";
import { AccessTokenService } from "../src/modules/accessToken/accessToken.service.js";

describe("AccessTokenService", () => {
  let accessTokenService: AccessTokenService;

  beforeEach(() => {
    accessTokenService = new AccessTokenService(
      new InMemoryAccessTokenRepository(),
    );
  });

  it("issues and verifies an access token", async () => {
    const token = await accessTokenService.issue(12);

    await expect(accessTokenService.verify(token)).resolves.toBe(12);
    await expect(
      accessTokenService.verify("unknown-token"),
    ).resolves.toBeNull();
  });

  it("revokes all access tokens belonging to a user", async () => {
    const firstToken = await accessTokenService.issue(12);
    const secondToken = await accessTokenService.issue(12);
    const otherUserToken = await accessTokenService.issue(13);

    await accessTokenService.revokeByUserId(12);

    await expect(accessTokenService.verify(firstToken)).resolves.toBeNull();
    await expect(accessTokenService.verify(secondToken)).resolves.toBeNull();
    await expect(
      accessTokenService.verify(otherUserToken),
    ).resolves.toBe(13);
  });
});
